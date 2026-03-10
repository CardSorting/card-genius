import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// --- Schema Definitions ---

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

type SportsCardIdentification = z.infer<typeof SportsCardIdentificationSchema>;

const ScanRequestBodySchema = z.object({
  image: z.string().min(100), // Basic sanity check for base64
  game: z.enum(["mtg", "yugioh", "onepiece", "sports"]).default("mtg"),
});

// --- Utilities ---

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
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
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
  game: "mtg" | "yugioh" | "onepiece" | "sports";
  data: Identification;
}

type Identification = YgoCardIdentification | MtgCardIdentification | OnepieceCardIdentification | SportsCardIdentification;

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

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "No authorization header" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) {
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

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const UNIVERSAL_SYSTEM_PROMPT = `You are a multi-TCG and sports card identifier for Magic: The Gathering (MTG), Yu-Gi-Oh!, One Piece TCG, and Sports Cards (Baseball, Basketball, Football). 
Your goal is to detect which game/category the card belongs to and extract its specific data.

RULES:
1. For MTG cards: Extract name, set, number, type, mana_cost, color_identity (W,U,B,R,G).
2. For Yu-Gi-Oh! cards: Extract name, type (Monster/Spell/Trap), attribute, level, atk, def, race, passcode (8 digits), set_code (e.g. LOB-001).
3. For One Piece cards: Extract name, card_id (e.g. OP01-001), type (Leader/Character/Event/Stage), color, cost, power, counter.
4. For Sports Cards: Extract player (full name), year (e.g. "2023"), brand (Topps/Panini/Upper Deck/Bowman/etc), set_name (e.g. "Prizm", "Chrome", "Donruss"), card_number, sport (baseball/basketball/football/soccer/etc), team, variant (e.g. "Base", "Refractor", "Holo", "Prizm", "Rookie Card"), is_graded (boolean), grade (e.g. "PSA 10", "BGS 9.5"), is_autograph (boolean), is_memorabilia (boolean - jersey/patch), estimated_usd (your best market estimate for this specific card condition).

Respond with ONLY valid JSON in this format:
{
  "game": "mtg" | "yugioh" | "onepiece" | "sports",
  "confidence": 0.0-1.0,
  "tip": "...",
  "candidates": [
    {
      "name": "...",
      "estimated_usd": 0.0,
      "confidence": 0.0-1.0
    }
  ]
}

For sports cards, include these additional fields in each candidate:
- player, year, brand, set_name, card_number, sport, team, variant, is_graded, grade, is_autograph, is_memorabilia

If you cannot identify the card, set confidence to 0.`;

    const gameLabels: Record<string, string> = {
      mtg: "Magic: The Gathering", yugioh: "Yu-Gi-Oh!", onepiece: "One Piece TCG", sports: "a Sports Card (Baseball, Basketball, or Football)",
    };

    console.log(`[scan-card] Dispatching UNIVERSAL AI identification request...`);
    const aiResponse = await fetchWithTimeout("https://ai.gateway.lovable.dev/v1/chat/completions", {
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
      }),
    });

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

    let identifications: Identification[];
    let detectedGame: string = game;
    let parsed: any = null;

    try {
      // Find JSON block if it exists
      let jsonString = content;
      const jsonStart = content.indexOf('{');
      const arrayStart = content.indexOf('[');

      let startIdx = -1;
      let endIdx = -1;

      if (jsonStart !== -1 && (arrayStart === -1 || jsonStart < arrayStart)) {
        startIdx = jsonStart;
        endIdx = content.lastIndexOf('}');
      } else if (arrayStart !== -1) {
        startIdx = arrayStart;
        endIdx = content.lastIndexOf(']');
      }

      if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
        jsonString = content.substring(startIdx, endIdx + 1);
        console.log(`[scan-card] Extracted JSON block starting at ${startIdx}`);
      }

      const cleaned = jsonString.replace(/```json?\n?/g, "").replace(/```/g, "").trim();
      parsed = JSON.parse(cleaned);

      if (parsed.game && parsed.candidates) {
        detectedGame = parsed.game;
        identifications = parsed.candidates;
      } else {
        identifications = Array.isArray(parsed) ? parsed : [parsed];
      }

      console.log(`[scan-card] Parsed ${identifications.length} candidates from AI content. Detected game: ${detectedGame}`);
    } catch (e) {
      console.error(`[scan-card] JSON parse failed on AI content. Raw content (up to 500 chars): ${content.substring(0, 500)}`);
      return new Response(JSON.stringify({ error: "Could not identify card", candidates: [] }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const candidates = [];

    if (detectedGame === "yugioh") {
      const getSpecificYgoType = (type: string = "") => {
        if (type.includes("Fusion")) return "Fusion Monster";
        if (type.includes("Synchro")) return "Synchro Monster";
        if (type.includes("Xyz")) return "Xyz Monster";
        if (type.includes("Link")) return "Link Monster";
        if (type.includes("Ritual")) return "Ritual Monster";
        if (type.includes("Pendulum")) {
          if (type.includes("Fusion")) return "Fusion Pendulum Monster";
          if (type.includes("Synchro")) return "Synchro Pendulum Monster";
          if (type.includes("Xyz")) return "Xyz Pendulum Monster";
          return "Pendulum Monster";
        }
        if (type.includes("Token")) return "Token";
        if (type.includes("Skill")) return "Skill Card";
        if (type.includes("Monster")) return type.includes("Normal") ? "Normal Monster" : "Effect Monster";
        if (type.includes("Spell")) return "Spell Card";
        if (type.includes("Trap")) return "Trap Card";
        return type || "Monster";
      };

      for (const rawId of identifications.slice(0, 3)) {
        const id = rawId as YgoCardIdentification;
        try {
          let ygoData: { data?: any[] } | null = null;
          if (id.passcode && id.passcode.length === 8 && !id.passcode.startsWith("0000")) {
            const passRes = await fetchWithTimeout(`https://db.ygoprodeck.com/api/v7/cardinfo.php?id=${id.passcode}`, {}, 10000);
            if (passRes.ok) ygoData = await passRes.json();
          }
          if (!ygoData || !ygoData.data?.[0]) {
            const searchName = encodeURIComponent(id.name);
            const nameRes = await fetchWithTimeout(`https://db.ygoprodeck.com/api/v7/cardinfo.php?fname=${searchName}`, {}, 10000);
            if (nameRes.ok) {
              const results = await nameRes.json();
              const fullData = (results.data || []) as any[];
              if (fullData.length === 1) {
                ygoData = { data: [fullData[0]] };
              } else if (fullData.length > 1) {
                const scoredResults = fullData.map((a) => {
                  let score = 0;
                  if (a.atk === id.atk) score += 10;
                  if (a.def === id.def) score += 10;
                  if (id.set_code && a.card_sets?.some((s: any) => s.set_code?.toLowerCase().includes(id.set_code!.toLowerCase()))) score += 15;
                  if (a.attribute === id.attribute) score += 5;
                  if (a.race === id.race) score += 5;
                  if (a.level === id.level) score += 3;
                  if (a.scale === id.level) score += 3;
                  return { card: a, score };
                });
                const bestMatch = scoredResults.sort((a, b) => b.score - a.score)[0].card;
                ygoData = { data: [bestMatch] };
              }
            }
          }
          const card = ygoData?.data?.[0];
          if (card) {
            console.log(`[scan-card] YGO Match found: ${card.name} (ID: ${card.id})`);
            const ygoPrice = card.card_prices?.[0];
            candidates.push({
              card_id: String(card.id), card_name: card.name,
              card_image_url: card.card_images?.[0]?.image_url_small || "",
              card_set: id.set_code || "", card_number: "",
              card_type: getSpecificYgoType(card.type), energy_type: "",
              atk: card.atk, def: card.def, level: card.level,
              attribute: card.attribute || id.attribute || "",
              card_race: card.race || id.race || "",
              archetype: card.archetype || "", description: card.desc || "",
              pendulum_scale: card.scale || null, pendulum_text: card.pend_desc || "",
              link_value: card.linkval || null, link_markers: card.linkmarkers || [],
              legalities: card.banlist_info || {}, raw_type: card.type || "",
              frame_type: card.frameType || "", artist: card.misc_info?.[0]?.artist || "",
              confidence: id.confidence || 0.5,
              prices: ygoPrice ? {
                tcgplayer: ygoPrice.tcgplayer_price || undefined,
                cardmarket: ygoPrice.cardmarket_price || undefined,
                ebay: ygoPrice.ebay_price || undefined,
                amazon: ygoPrice.amazon_price || undefined,
                coolstuffinc: ygoPrice.coolstuffinc_price || undefined,
              } : (id as any).estimated_usd ? { usd: (id as any).estimated_usd } : undefined,
              price_source: ygoPrice ? "YGOPRODeck" : (id as any).estimated_usd ? "AI" : null,
            });
          }
        } catch (err) {
          console.error(`[scan-card] YGO lookup failed for ${id.name}:`, err);
        }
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
                candidates.push({
                  card_id: card.card_id || id.card_id,
                  card_name: card.card_name || id.name,
                  card_image_url: card.card_image || "",
                  card_set: card.card_set || "", card_number: card.card_id || "",
                  card_type: card.card_type || id.type || "Character",
                  energy_type: card.card_color || id.color || "",
                  attribute: card.card_color || id.color || "",
                  description: card.card_effect || "",
                  hp: card.card_power ? String(card.card_power) : null,
                  card_race: card.card_trait || "", rarity: card.card_rarity || "",
                  prices: {
                    tcgplayer: card.inventory_price || card.market_price || (id as any).estimated_usd || undefined,
                  },
                  price_source: (card.inventory_price || card.market_price) ? "OPTCGAPI" : (id as any).estimated_usd ? "AI" : null,
                });
              }
            }
          }
          if (candidates.length === 0 && id.name) {
            const searchRes = await fetchWithTimeout(`https://optcgapi.com/api/allSetCards/`, {}, 15000);
            if (searchRes.ok) {
              const allCards = await searchRes.json();
              const matches = (Array.isArray(allCards) ? allCards : []).filter(
                (c: any) => c.card_name?.toLowerCase().includes(id.name.toLowerCase())
              ).slice(0, 3);
              for (const card of matches) {
                candidates.push({
                  card_id: card.card_id || `op-${crypto.randomUUID()}`,
                  card_name: card.card_name || id.name,
                  card_image_url: card.card_image || "",
                  card_set: card.card_set || "", card_number: card.card_id || "",
                  card_type: card.card_type || id.type || "Character",
                  energy_type: card.card_color || id.color || "",
                  attribute: card.card_color || id.color || "",
                  description: card.card_effect || "",
                  hp: card.card_power ? String(card.card_power) : null,
                  card_race: card.card_trait || "", rarity: card.card_rarity || "",
                  prices: {
                    tcgplayer: card.inventory_price || card.market_price || (id as any).estimated_usd || undefined,
                  },
                  price_source: (card.inventory_price || card.market_price) ? "OPTCGAPI" : (id as any).estimated_usd ? "AI" : null,
                });
              }
            }
          }
          await new Promise(r => setTimeout(r, 100));
        } catch { /* skip */ }
      }
    } else if (detectedGame === "mtg") {
      for (const rawId of identifications.slice(0, 3)) {
        const id = rawId as MtgCardIdentification;
        try {
          let scryfallRes = await fetchWithTimeout(`https://api.scryfall.com/cards/named?fuzzy=${encodeURIComponent(id.name)}`, {}, 15000);

          // Fallback: search by name if fuzzy fails
          if (!scryfallRes.ok && id.name) {
            console.log(`[scan-card] MTG fuzzy search failed for ${id.name}, trying search API...`);
            scryfallRes = await fetchWithTimeout(`https://api.scryfall.com/cards/search?q=name:"${encodeURIComponent(id.name)}"`, {}, 15000);
          }

          if (scryfallRes.ok) {
            const scryData = await scryfallRes.json();
            const card = scryData.object === "list" ? scryData.data[0] : scryData;

            if (card) {
              console.log(`[scan-card] MTG Match found: ${card.name} (Set: ${card.set_name})`);
              candidates.push({
                card_id: card.id, card_name: card.name,
                card_image_url: card.image_uris?.small || card.card_faces?.[0]?.image_uris?.small || "",
                card_set: card.set_name || "", card_number: card.collector_number || "",
                card_type: card.type_line?.split("—")[0]?.trim() || "", energy_type: "",
                mana_cost: card.mana_cost || "", color_identity: card.color_identity || [],
                cmc: card.cmc || 0, rarity: card.rarity || "", oracle_text: card.oracle_text || "",
                power: card.power || "", toughness: card.toughness || "",
                flavor_text: card.flavor_text || "", keywords: card.keywords || [],
                produced_mana: card.produced_mana || [], full_type_line: card.type_line || "",
                legalities: card.legalities || {},
                loyalty: card.loyalty || null, defense_stats: card.defense || null,
                watermark: card.watermark || "", artist: card.artist || "",
                confidence: id.confidence || 0.5,
                prices: card.prices ? {
                  usd: card.prices.usd || undefined,
                  usd_foil: card.prices.usd_foil || undefined,
                  eur: card.prices.eur || undefined,
                  eur_foil: card.prices.eur_foil || undefined,
                  tix: card.prices.tix || undefined,
                } : (id as any).estimated_usd ? { usd: (id as any).estimated_usd } : undefined,
                price_source: card.prices ? "Scryfall" : (id as any).estimated_usd ? "AI" : null,
              });
            }
          } else {
            console.warn(`[scan-card] MTG lookup failed at Scryfall (Status: ${scryfallRes.status}) for ${id.name}`);
          }
          await new Promise(r => setTimeout(r, 100));
        } catch (err) {
          console.error(`[scan-card] MTG process failed for ${id.name}:`, err);
        }
      }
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
            trend: priceSource === "PlayMoreTCG" ? (id.estimated_usd > Number(indexedPrice) ? "up" : "down") : "neutral",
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
        card_id: `manual-${crypto.randomUUID()}`, card_name: id.name || "Unknown",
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
