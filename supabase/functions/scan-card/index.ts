import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// --- Schema Definitions ---

const BaseCardSchema = z.object({
  name: z.string().min(1),
  confidence: z.number().min(0).max(1),
  estimated_usd: z.number().optional().nullable(),
});

const MtgCardSchema = BaseCardSchema.extend({
  set: z.string().optional().nullable(),
  number: z.string().optional().nullable(),
  type: z.string().optional().nullable(),
  mana_cost: z.string().optional().nullable(),
  color_identity: z.array(z.string()).optional().nullable(),
});

const PokemonCardSchema = BaseCardSchema.extend({
  set: z.string().optional().nullable(),
  number: z.string().optional().nullable(),
  type: z.string().optional().nullable(),
  rarity: z.string().optional().nullable(),
});

const YgoCardSchema = BaseCardSchema.extend({
  type: z.string().optional().nullable(),
  attribute: z.string().optional().nullable(),
  level: z.number().optional().nullable(),
  atk: z.number().optional().nullable(),
  def: z.number().optional().nullable(),
  race: z.string().optional().nullable(),
  passcode: z.string().optional().nullable(),
  set_code: z.string().optional().nullable(),
});

const OnepieceCardSchema = BaseCardSchema.extend({
  card_id: z.string().optional().nullable(),
  type: z.string().optional().nullable(),
  color: z.string().optional().nullable(),
  cost: z.number().optional().nullable(),
  power: z.number().optional().nullable(),
  counter: z.number().optional().nullable(),
});

const SportsCardIdentificationSchema = z.object({
  player: z.string().min(1),
  year: z.string().optional().nullable(),
  brand: z.string().optional().nullable(),
  set_name: z.string().optional().nullable(),
  card_number: z.string().optional().nullable(),
  sport: z.string().optional().nullable(),
  team: z.string().optional().nullable(),
  variant: z.string().optional().nullable().default("Base"),
  is_graded: z.boolean().optional().nullable().default(false),
  grade: z.string().optional().nullable(),
  is_autograph: z.boolean().optional().nullable().default(false),
  is_memorabilia: z.boolean().optional().nullable().default(false),
  estimated_usd: z.number().optional().nullable(),
  confidence: z.number().min(0).max(1),
});

const AIResponseSchema = z.object({
  game: z.enum(["mtg", "pokemon", "yugioh", "onepiece", "sports"]),
  confidence: z.number().min(0).max(1),
  tip: z.string().optional().nullable(),
  candidates: z.array(z.any()),
});

type SportsCardIdentification = z.infer<typeof SportsCardIdentificationSchema>;

const ScanRequestBodySchema = z.object({
  image: z.string().min(100), // Basic sanity check for base64
  game: z.enum(["mtg", "pokemon", "yugioh", "onepiece", "sports"]).default("mtg"),
});

// --- Utilities ---

const logGlobalScan = async (client: any, data: {
  game: string;
  card_name: string;
  card_image_url?: string | null;
  card_set?: string | null;
  card_number?: string | null;
  rarity?: string | null;
  estimated_usd?: number | null;
  scanned_by?: string | null;
}) => {
  try {
    const { error } = await client.from("global_scans").insert({
      game: data.game,
      card_name: data.card_name,
      card_image_url: data.card_image_url,
      card_set: data.card_set,
      card_number: data.card_number,
      rarity: data.rarity,
      estimated_usd: data.estimated_usd,
      scanned_by: data.scanned_by,
    });
    if (error) console.error("[scan-card] Failed to log global scan:", error);
  } catch (err) {
    console.error("[scan-card] Exception logging global scan:", err);
  }
};

const normalizeKey = (parts: (string | null | undefined)[]) => {
  return parts
    .map(p => {
      let val = (p || "").toLowerCase().replace(/[^a-z0-9]/g, "").trim();
      // Advanced sports normalization: Remove common suffixes that AI might inconsistently include
      val = val.replace(/(jr|sr|iii|ii|iv)$/, "");
      return val;
    })
    .join("|");
};

// Initialize Service Client once (lazy initialization)
let _serviceClient: any = null;
const getServiceClient = () => {
  if (!_serviceClient) {
    _serviceClient = createClient(
      (globalThis as any).Deno.env.get("SUPABASE_URL") ?? "",
      (globalThis as any).Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );
  }
  return _serviceClient;
};

// ... (other interfaces kept for reference or legacy)
interface YgoCardIdentification {
  name: string;
  type: string;
  attribute?: string;
  level?: number;
  atk?: number;
  def?: number;
  race?: string;
  passcode?: string;
  set_code?: string;
  confidence: number;
}

interface MtgCardIdentification {
  name: string;
  set: string;
  number: string;
  type: string;
  mana_cost: string;
  color_identity: string[];
  confidence: number;
}

interface PokemonCardIdentification {
  name: string;
  set: string;
  number: string;
  type: string;
  rarity: string;
  confidence: number;
}

interface OnepieceCardIdentification {
  name: string;
  card_id: string;
  type: string;
  color: string;
  cost?: number;
  power?: number;
  counter?: number;
  confidence: number;
}

interface UniversalIdentification {
  game: "mtg" | "pokemon" | "yugioh" | "onepiece" | "sports";
  data: Identification;
}

type Identification = PokemonCardIdentification | YgoCardIdentification | MtgCardIdentification | OnepieceCardIdentification | SportsCardIdentification;

// Simple in-memory rate limiting (per function instance)
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const MAX_SCANS_PER_WINDOW = 15;
const scanTracker = new Map<string, { count: number; lastReset: number }>();

async function fetchWithTimeout(url: string, options: any, timeoutMs = 25000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    return response;
  } finally {
    clearTimeout(id);
  }
}

/**
 * Robust fetch with exponential backoff for 429 errors
 */
async function fetchWithRetry(url: string, options: any, maxRetries = 3) {
  let lastError;
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetchWithTimeout(url, options);

      // If 429, retry with backoff
      if (response.status === 429 && i < maxRetries - 1) {
        const delay = Math.pow(2, i) * 1000 + Math.random() * 1000;
        console.warn(`[scan-card] Rate limited (429). Retrying in ${Math.round(delay)}ms... (Attempt ${i + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }

      return response;
    } catch (err) {
      lastError = err;
      if (i < maxRetries - 1) {
        const delay = Math.pow(2, i) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
    }
  }
  throw lastError || new Error("Max retries reached");
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "No authorization header" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const accessToken = authHeader.replace("Bearer ", "").trim();
    const supabaseClient = createClient(
      (globalThis as any).Deno.env.get("SUPABASE_URL") ?? "",
      (globalThis as any).Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? (globalThis as any).Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(accessToken);
    if (authError || !user) {
      console.error("[scan-card] Auth validation failed:", authError);
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Rate limiting check
    const now = Date.now();
    const userTrack = scanTracker.get(user.id) || { count: 0, lastReset: now };
    if (now - userTrack.lastReset > RATE_LIMIT_WINDOW) {
      userTrack.count = 0;
      userTrack.lastReset = now;
    }
    userTrack.count++;
    scanTracker.set(user.id, userTrack);

    if (userTrack.count > MAX_SCANS_PER_WINDOW) {
      console.warn(`[scan-card] Rate limit exceeded for user ${user.id}`);
      return new Response(JSON.stringify({ error: "Rate limit exceeded. Please wait a minute." }), {
        status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const parseResult = ScanRequestBodySchema.safeParse(body);

    if (!parseResult.success) {
      console.error("[scan-card] Invalid request body:", parseResult.error);
      return new Response(JSON.stringify({ error: "Invalid request body", details: parseResult.error }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { image, game } = parseResult.data;

    // Payload size validation (approx 5MB base64)
    if (image.length > 5 * 1024 * 1024) {
      return new Response(JSON.stringify({ error: "Image too large (max 5MB)" }), {
        status: 413, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`[scan-card] Request from ${user.id}. Game: ${game}, Image size: ${image ? image.length : 0} chars`);

    if (!image) {
      console.error("[scan-card] No image provided in request body");
      return new Response(JSON.stringify({ error: "No image provided" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = (globalThis as any).Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const UNIVERSAL_SYSTEM_PROMPT = `You are a professional TCG and Sports Card identification expert. Your task is to identify the card in the provided image and return structured data.

GUIDANCE FOR IDENTIFICATION:
- MTG: Focus on the card name at the top left and the expansion symbol/collector number at the bottom left/right.
- Pokemon: Focus on the card name, set symbol at the bottom, and the set number (e.g., 123/456).
- Yu-Gi-Oh!: Focus on the card name, the 8-digit passcode at the very bottom left, and the set code (e.g., LOB-001) below the artwork.
- One Piece: Focus on the card name and the card ID (e.g., OP01-001) at the bottom.
- Sports: Focus on the player name, year, brand, and card number. Check if it's graded (Slab).

CORE RULES:
1. Return ONLY a valid JSON object. Do not include any conversational text.
2. If multiple cards are possible, list up to 3 candidates in the 'candidates' array.
3. Use null for unknown fields.

JSON STRUCTURE:
{
  "game": "mtg" | "pokemon" | "yugioh" | "onepiece" | "sports",
  "confidence": 0.0 to 1.0,
  "tip": "Helpful advice",
  "candidates": [
    {
      "name": "Card Name",
      "estimated_usd": 0.00,
      "confidence": 0.0 to 1.0,
      // Extras by Game:
      // MTG: set, number, type, mana_cost, color_identity
      // Pokemon: set, number, type, rarity
      // YGO: type, attribute, level, atk, def, race, passcode, set_code
      // One Piece: card_id, type, color, cost, power, counter
      // Sports: player, year, brand, set_name, card_number, sport, team, variant, is_graded, grade, is_autograph, is_memorabilia
    }
  ]
}`;

    const gameLabels: Record<string, string> = {
      mtg: "Magic: The Gathering", yugioh: "Yu-Gi-Oh!", onepiece: "One Piece TCG", sports: "a Sports Card (Baseball, Basketball, or Football)",
    };

    const requestId = crypto.randomUUID();
    console.log(`[scan-card][${requestId}] Dispatching UNIVERSAL AI identification request...`);
    console.log(`[scan-card][${requestId}] Model: google/gemini-3-flash-preview, Game Hint: ${game}`);

    const startTime = Date.now();
    const aiResponse = await fetchWithRetry("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: UNIVERSAL_SYSTEM_PROMPT },
            {
              role: "user",
              content: [
                { type: "text", text: `Identify this trading card. It is likely from ${gameLabels[game] || "a TCG"}:` },
                { type: "image_url", image_url: { url: image } },
              ],
            },
          ],
          response_format: { "type": "json_object" },
          temperature: 0.2, // Lower temperature for more consistent JSON
        }),
      });
    const duration = Date.now() - startTime;

    if (!aiResponse.ok) {
      console.error(`[scan-card] AI Gateway error: ${aiResponse.status} ${aiResponse.statusText}`);
      const errorText = await aiResponse.text();
      // SECURITY: Don't log full error if it contains image data
      console.error(`[scan-card] AI Gateway error details: ${errorText.substring(0, 1000)}`);

      if (aiResponse.status === 429) return new Response(JSON.stringify({ error: "Rate limit exceeded." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      if (aiResponse.status === 402) return new Response(JSON.stringify({ error: "AI credits exhausted." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      throw new Error(`AI identification failed with status ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices?.[0]?.message?.content || "";

    console.log(`[scan-card][${requestId}] AI Response received in ${duration}ms. Content length: ${content.length}`);

    let identifications: Identification[];
    let detectedGame: string = game;
    let parsed: any = null;

    try {
      // Improved JSON extraction using a more resilient approach
      let cleanedContent = content.trim();

      // Remove potential markdown code blocks
      cleanedContent = cleanedContent.replace(/^```json\s*/i, '').replace(/\s*```$/i, '');

      // Find the first occurrence of { or [ and the last occurrence of } or ]
      const firstBrace = cleanedContent.indexOf('{');
      const firstBracket = cleanedContent.indexOf('[');
      let startIndex = -1;
      let isObject = true;

      if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
        startIndex = firstBrace;
        isObject = true;
      } else if (firstBracket !== -1) {
        startIndex = firstBracket;
        isObject = false;
      }

      if (startIndex === -1) {
        throw new Error("No JSON structure found in AI response");
      }

      const endIndex = isObject ? cleanedContent.lastIndexOf('}') : cleanedContent.lastIndexOf(']');
      if (endIndex === -1 || endIndex < startIndex) {
        throw new Error("Incomplete JSON structure in AI response");
      }

      const jsonString = cleanedContent.substring(startIndex, endIndex + 1);

      try {
        parsed = JSON.parse(jsonString);
      } catch (parseError) {
        console.error(`[scan-card] Initial JSON.parse failed, attempting aggressive cleanup`);
        // Aggressive cleanup: remove non-printable characters and fix common LLM formatting issues
        const aggressiveClean = jsonString
          .replace(/[\u0000-\u001F\u007F-\u009F]/g, "") // Remove control characters
          .replace(/\n/g, " ")
          .replace(/\r/g, "")
          .trim();
        parsed = JSON.parse(aggressiveClean);
      }

      // Structural validation of the parsed data
      if (parsed.game && Array.isArray(parsed.candidates)) {
        detectedGame = parsed.game;
        identifications = parsed.candidates;
      } else if (Array.isArray(parsed)) {
        identifications = parsed;
        // Infer game from content if possible
        if (identifications.length > 0) {
          const first = identifications[0] as any;
          if (first.sport || first.player) detectedGame = "sports";
          else if (first.mana_cost || first.color_identity) detectedGame = "mtg";
          else if (first.passcode || first.set_code) detectedGame = "yugioh";
          else if (first.card_id && (first.color || first.power)) detectedGame = "onepiece";
          else if (first.rarity && first.number) detectedGame = "pokemon";
        }
      } else if (parsed.name || parsed.player) {
        identifications = [parsed];
      } else {
        throw new Error("Parsed JSON does not contain expected card identification fields");
      }

      console.log(`[scan-card] Successfully parsed ${identifications.length} candidates. Detected game: ${detectedGame}`);
    } catch (e: any) {
      console.warn(`[scan-card] AI Parsing partially failed, falling back to empty list: ${e.message}`);
      
      // Return a 200 with an empty candidates list and a helpful tip
      // This prevents the "Error 200" toast in the frontend and uses the existing "No card detected" UI
      return new Response(JSON.stringify({
        candidates: [],
        detectedGame: game,
        tip: "Sorry, I couldn't clearly identify this card. Try again with better lighting or a flatter angle."
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const candidates = [];

    if (detectedGame === "yugioh") {
      const ygoPromises = identifications.slice(0, 3).map(async (rawId) => {
        const id = rawId as YgoCardIdentification;
        try {
          let ygoData: { data?: any[] } | null = null;
          if (id.passcode && id.passcode.length === 8 && !id.passcode.startsWith("0000")) {
            const passRes = await fetchWithTimeout(`https://db.ygoprodeck.com/api/v7/cardinfo.php?id=${id.passcode}`, {}, 10000);
            if (passRes.ok) ygoData = await passRes.json();
          }
          const card = ygoData?.data?.[0];
          if (card) {
            const candidate = {
              card_id: String(card.id), card_name: card.name,
              card_image_url: card.card_images?.[0]?.image_url_small || "",
              card_set: id.set_code || "", card_number: "",
              card_type: "Yu-Gi-Oh!", energy_type: "",
              attribute: card.attribute || id.attribute || "",
              confidence: id.confidence || 0.5,
              prices: card.card_prices?.[0] ? { tcgplayer: card.card_prices[0].tcgplayer_price } : undefined,
              price_source: card.card_prices?.[0] ? "YGOPRODeck" : null,
            };
            logGlobalScan(getServiceClient(), {
              game: "yugioh", card_name: candidate.card_name, card_image_url: candidate.card_image_url,
              card_set: candidate.card_set, scanned_by: user.id
            });
            return candidate;
          }
        } catch (err) { console.warn("[scan-card] YGO error:", err); }
        return null;
      });
      const results = await Promise.all(ygoPromises);
      candidates.push(...results.filter(Boolean));
    } else if (detectedGame === "pokemon") {
      for (const rawId of identifications.slice(0, 3)) {
        const id = rawId as PokemonCardIdentification;
        const candidate = {
          card_id: `pkmn-${crypto.randomUUID()}`,
          card_name: id.name, card_image_url: "", card_set: id.set || "",
          card_number: id.number || "", card_type: "Pokémon", rarity: id.rarity || "",
          confidence: id.confidence || 0.5,
          prices: (id as any).estimated_usd ? { usd: (id as any).estimated_usd } : undefined,
          price_source: (id as any).estimated_usd ? "AI" : null,
        };
        candidates.push(candidate);
        logGlobalScan(getServiceClient(), {
          game: "pokemon", card_name: candidate.card_name, card_set: candidate.card_set,
          card_number: candidate.card_number, rarity: candidate.rarity,
          estimated_usd: (id as any).estimated_usd, scanned_by: user.id
        });
      }
    } else if (detectedGame === "onepiece") {
      for (const rawId of identifications.slice(0, 3)) {
        const id = rawId as OnepieceCardIdentification;
        try {
          if (id.card_id) {
            const optcgRes = await fetchWithTimeout(`https://optcgapi.com/api/sets/card/${encodeURIComponent(id.card_id)}/`, {}, 10000);
            if (optcgRes.ok) {
              const card = await optcgRes.json();
              if (card) {
                const candidate = {
                  card_id: card.card_id || id.card_id, card_name: card.card_name || id.name,
                  card_image_url: card.card_image || "", card_set: card.card_set || "",
                  card_number: card.card_id || "", card_type: card.card_type || "Character",
                  confidence: id.confidence || 0.5,
                  prices: { tcgplayer: card.market_price || (id as any).estimated_usd },
                  price_source: card.market_price ? "OPTCGAPI" : "AI",
                };
                candidates.push(candidate);
                logGlobalScan(getServiceClient(), {
                  game: "onepiece", card_name: candidate.card_name, card_image_url: candidate.card_image_url,
                  card_set: candidate.card_set, card_number: candidate.card_number, scanned_by: user.id
                });
              }
            }
          }
        } catch (err) { console.warn("[scan-card] OP error:", err); }
      }
    } else if (detectedGame === "mtg") {
      const mtgPromises = identifications.slice(0, 3).map(async (rawId) => {
        const id = rawId as MtgCardIdentification;
        try {
          const scryfallRes = await fetchWithTimeout(`https://api.scryfall.com/cards/named?fuzzy=${encodeURIComponent(id.name)}`, {}, 15000);
          if (scryfallRes.ok) {
            const card = await scryfallRes.json();
            const candidate = {
              card_id: card.id, card_name: card.name,
              card_image_url: card.image_uris?.small || card.card_faces?.[0]?.image_uris?.small || "",
              card_set: card.set_name || "", card_number: card.collector_number || "",
              card_type: "Magic", confidence: id.confidence || 0.5,
              prices: card.prices ? { usd: card.prices.usd } : undefined,
              price_source: card.prices ? "Scryfall" : null,
            };
            logGlobalScan(getServiceClient(), {
              game: "mtg", card_name: candidate.card_name, card_image_url: candidate.card_image_url,
              card_set: candidate.card_set, card_number: candidate.card_number, scanned_by: user.id
            });
            return candidate;
          }
        } catch (err) { console.warn("[scan-card] MTG error:", err); }
        return null;
      });
      const results = await Promise.all(mtgPromises);
      candidates.push(...results.filter(Boolean));
    } else if (detectedGame === "sports") {
      const serviceClient = getServiceClient();
      let publicImageUrl = "";

      // Upload image to Supabase Storage if it's a sports card
      if (image && image.startsWith("data:image")) {
        try {
          const contentType = image.split(";")[0].split(":")[1];
          const base64Data = image.split(",")[1];
          const blob = await (await fetch(`data:${contentType};base64,${base64Data}`)).blob();
          const fileName = `${user.id}/${crypto.randomUUID()}.jpg`;

          const { data: uploadData, error: uploadError } = await serviceClient.storage
            .from("card-photos")
            .upload(fileName, blob, { contentType: "image/jpeg", upsert: true });

          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = serviceClient.storage
            .from("card-photos")
            .getPublicUrl(fileName);

          publicImageUrl = publicUrl;
          console.log(`[scan-card] Image uploaded successfully: ${publicImageUrl}`);
        } catch (uploadErr) {
          console.error("[scan-card] Image upload failed:", uploadErr);
          // Non-fatal, we still want to return candidates
        }
      }

      for (const rawId of identifications.slice(0, 3)) {
        // Use Zod to parse/validate the AI output
        const parseResult = SportsCardIdentificationSchema.safeParse(rawId);
        if (!parseResult.success) {
          console.warn("[scan-card] Invalid sports identification from AI:", parseResult.error);
          continue;
        }

        const id = parseResult.data;
        try {
          const sportLabel = id.sport ? id.sport.charAt(0).toUpperCase() + id.sport.slice(1) : "Sports";
          const displayName = id.player;
          const setInfo = [id.year, id.brand, id.set_name].filter(Boolean).join(" ");
          const variantInfo = id.variant || "Base";

          console.log(`[scan-card] Sports card identified: ${displayName} - ${setInfo} (${variantInfo})`);

          // Build robust normalized card_key
          const cardKey = normalizeKey([
            id.player,
            id.year,
            id.brand,
            id.set_name,
            id.card_number,
            id.sport
          ]);

          // Record AI price estimate in the price index
          if (id.estimated_usd && id.estimated_usd > 0) {
            try {
              const { error: insertError } = await serviceClient.from("sports_card_prices").insert({
                card_key: cardKey,
                player: displayName,
                year: id.year || null,
                brand: id.brand || null,
                set_name: id.set_name || null,
                card_number: id.card_number || null,
                sport: id.sport || null,
                team: id.team || null,
                variant: variantInfo,
                is_graded: id.is_graded || false,
                grade: id.grade || null,
                is_autograph: id.is_autograph || false,
                is_memorabilia: id.is_memorabilia || false,
                estimated_usd: id.estimated_usd,
                confidence: id.confidence,
                source: "ai",
                scanned_by: user.id || null,
                image_url: publicImageUrl || null, // Persist the photo!
              });
              if (insertError) throw insertError;
              console.log(`[scan-card] Price estimate recorded: ${cardKey} = $${id.estimated_usd}`);
            } catch (priceErr) {
              console.error(`[scan-card] Failed to record price estimate for ${cardKey}:`, priceErr);
              // Non-fatal, continue processing
            }
          }

          // Check if we have existing price data for this card
          let indexedPrice = id.estimated_usd ? String(id.estimated_usd) : undefined;
          let priceSource = id.estimated_usd ? "AI" : null;

          try {
            const { data: priceData } = await serviceClient
              .from("sports_card_price_index")
              .select("avg_price_usd, estimate_count")
              .eq("card_key", cardKey)
              .maybeSingle(); // Better than .single() to avoid 406 on missing

            if (priceData && priceData.estimate_count >= 2) {
              indexedPrice = String(priceData.avg_price_usd);
              priceSource = "PlayMoreTCG";
            }
          } catch (indexErr) {
            console.warn(`[scan-card] Failed to fetch price index for ${cardKey}:`, indexErr);
          }

          candidates.push({
            card_id: `sports-${crypto.randomUUID()}`,
            card_name: displayName,
            card_image_url: publicImageUrl || "", // Return the actual photo to the UI
            card_set: setInfo || "Unknown Set",
            card_number: id.card_number || "",
            card_type: sportLabel,
            energy_type: "",
            attribute: id.team || "",
            description: `${variantInfo}${id.team ? ` · ${id.team}` : ""}`,
            rarity: variantInfo,
            confidence: id.confidence,
            prices: indexedPrice ? { usd: indexedPrice } : undefined,
            price_source: priceSource,
            market_consensus: priceSource === "PlayMoreTCG" ? indexedPrice : null,
            trend: priceSource === "PlayMoreTCG" ? ((id.estimated_usd ?? 0) > Number(indexedPrice) ? "up" : "down") : "neutral",
          });

          // Log Global Scan
          logGlobalScan(getServiceClient(), {
            game: "sports",
            card_name: displayName,
            card_image_url: publicImageUrl || null,
            card_set: setInfo,
            card_number: id.card_number,
            rarity: variantInfo,
            estimated_usd: id.estimated_usd,
            scanned_by: user.id,
          });
        } catch (err) {
          console.error(`[scan-card] Sports card process failed for candidate:`, err);
        }
      }
    }

    // Fallback
    if (candidates.length === 0 && identifications.length > 0) {
      const id = identifications[0];
      const fallback: Record<string, unknown> = {
        card_id: `manual-${crypto.randomUUID()}`, card_name: (id as any).name || (id as any).player || "Unknown",
        card_image_url: "", card_set: (id as any).set || "", card_number: (id as any).number || "",
        card_type: (id as any).type || (detectedGame === "mtg" ? "Creature" : detectedGame === "onepiece" ? "Character" : detectedGame === "sports" ? "Sports" : "Monster"),
        energy_type: "",
        confidence: (id.confidence || 0.5) * 0.7,
      };
      if (detectedGame === "yugioh") {
        const yid = id as YgoCardIdentification;
        fallback.atk = yid.atk; fallback.def = yid.def; fallback.level = yid.level; fallback.attribute = yid.attribute || ""; fallback.card_race = yid.race || "";
      }
      if (detectedGame === "mtg") {
        const mid = id as MtgCardIdentification;
        fallback.mana_cost = mid.mana_cost || ""; fallback.color_identity = mid.color_identity || []; fallback.cmc = 0; fallback.rarity = ""; fallback.oracle_text = "";
      }
      if (detectedGame === "onepiece") {
        const oid = id as OnepieceCardIdentification;
        fallback.attribute = oid.color || ""; fallback.description = "";
      }
      if (detectedGame === "sports") {
        const sid = id as SportsCardIdentification;
        fallback.attribute = sid.team || ""; fallback.description = sid.variant || ""; fallback.rarity = sid.variant || "";
      }
      candidates.push(fallback);
    }

    console.log(`[scan-card] Returning ${candidates.length} candidates to client. Detected game: ${detectedGame}`);
    return new Response(JSON.stringify({
      candidates,
      detectedGame,
      tip: (parsed as any).tip || null
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("[scan-card] FINAL CRITICAL ERROR:", e);
    return new Response(JSON.stringify({
      error: e instanceof Error ? e.message : "Unknown error",
      details: e instanceof Error ? e.stack : undefined
    }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
