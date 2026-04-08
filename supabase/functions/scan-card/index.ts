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

// LLM Schemas removed for total sovereignty

type SportsCardIdentification = z.infer<typeof SportsCardIdentificationSchema>;

const ScanRequestBodySchema = z.object({
  image: z.string().min(100), // Basic sanity check for base64
  game: z.enum(["mtg", "pokemon", "yugioh", "onepiece", "sports"]).default("mtg"),
  phash: z.string().optional().nullable(),
  ocrResult: z.object({
    name: z.string(),
    setInfo: z.string(),
  }).optional().nullable(),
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
  phash?: string | null;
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
      phash: data.phash,
    });
    if (error) console.error("[scan-card] Failed to log global scan:", error);
  } catch (err) {
    console.error("[scan-card] Exception logging global scan:", err);
  }
};

const findGlobalScanMatch = async (client: any, phash?: string | null, ocrResult?: any | null, game?: string): Promise<{ data: any, method: 'phash' | 'semantic' } | null> => {
  if (!phash && !ocrResult?.name) return null;

  try {
    // 1. Try pHash similarity search (Phase 4: Fuzzy Match)
    if (phash) {
      const { data: recentScans } = await client
        .from("global_scans")
        .select("*")
        .eq("game", game)
        .not("phash", "is", null)
        .order("created_at", { ascending: false })
        .limit(100);

      if (recentScans && recentScans.length > 0) {
        let bestMatch = null;
        let minDistance = 1.0;

        for (const scan of recentScans) {
          if (!scan.phash) continue;
          
          let diffs = 0;
          const len = Math.min(phash.length, scan.phash.length);
          for (let i = 0; i < len; i++) {
            if (phash[i] !== scan.phash[i]) diffs++;
          }
          const distance = diffs / len;

          if (distance < minDistance) {
            minDistance = distance;
            bestMatch = scan;
          }
        }

        if (bestMatch && minDistance <= 0.1) {
          console.log(`[scan-card] Global fuzzy pHash match: "${bestMatch.card_name}" (${((1 - minDistance) * 100).toFixed(1)}%)`);
          return { data: bestMatch, method: 'phash' };
        }
      }
    }

    // 2. Phase 5: Semantic OCR Search (Price Index Match for Sports)
    if (ocrResult?.name && game === 'sports') {
      const { data: indexMatch } = await client
        .from("sports_card_price_index")
        .select("*")
        .ilike("player", `%${ocrResult.name.trim()}%`)
        .order("estimate_count", { ascending: false })
        .limit(5);

      if (indexMatch && indexMatch.length === 1) {
        const match = indexMatch[0];
        console.log(`[scan-card] Phase 5 Semantic OCR hit in price index: ${match.player}`);
        return { 
          data: {
            id: match.card_key,
            card_name: match.player,
            card_set: match.set_name,
            card_number: match.card_number,
            game: 'sports',
            estimated_usd: match.avg_price_usd,
            card_image_url: match.image_url,
            rarity: match.variant
          }, 
          method: 'semantic' 
        };
      }
    }

    // 3. Exact OCR name match (Legacy fallback)
    if (ocrResult?.name) {
      const { data: nameMatch } = await client
        .from("global_scans")
        .select("*")
        .ilike("card_name", ocrResult.name.trim())
        .eq("game", game)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (nameMatch) {
        console.log(`[scan-card] Global history shortcut: Found OCR name match for "${nameMatch.card_name}"`);
        return { data: nameMatch, method: 'semantic' };
      }
    }
  } catch (err) {
    console.error("[scan-card] Global match lookup error:", err);
  }
  return null;
};

/**
 * Phase 6: Unified Telemetry & Audit Logging
 */
const logAudit = async (client: any, data: {
  user_id?: string;
  game?: string;
  method: 'ocr' | 'phash' | 'semantic' | 'ai';
  latency_ms: number;
  confidence: number;
  card_name?: string;
}) => {
  try {
    const { error } = await client.from("scanner_audit_logs").insert({
      user_id: data.user_id,
      game: data.game,
      method: data.method,
      latency_ms: data.latency_ms,
      confidence: data.confidence,
      card_name: data.card_name,
    });
    if (error) console.warn("[scan-card] Audit logging error:", error);
  } catch (err) {
    console.error("[scan-card] Failed to log audit:", err);
  }
};

/**
 * Phase 5: Distributed Rate Limiting (Supabase-backed)
 */
const checkUserQuota = async (client: any, userId: string): Promise<{ allowed: boolean; error?: string }> => {
  const WINDOW_MS = 60 * 1000;
  const LIMIT = 15;

  try {
    const { data: quota, error } = await client
      .from("user_quotas")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw error;

    const now = new Date();
    if (!quota) {
      await client.from("user_quotas").insert({ user_id: userId, scan_count: 1, last_reset: now.toISOString() });
      return { allowed: true };
    }

    const lastReset = new Date(quota.last_reset);
    if (now.getTime() - lastReset.getTime() > WINDOW_MS) {
      await client.from("user_quotas").update({ scan_count: 1, last_reset: now.toISOString() }).eq("user_id", userId);
      return { allowed: true };
    }

    if (quota.scan_count >= LIMIT) {
      return { allowed: false, error: "Global rate limit reached. Please wait 60s." };
    }

    await client.from("user_quotas").update({ scan_count: quota.scan_count + 1 }).eq("user_id", userId);
    return { allowed: true };
  } catch (err) {
    console.error("[scan-card] Quota check bypass (fail open):", err);
    return { allowed: true };
  }
};

const normalizeKey = (parts: (string | null | undefined)[]) => {
  return parts
    .map(p => {
      let val = (p || "").toLowerCase().trim();
      // Remove all punctuation including dots (for initials)
      val = val.replace(/[^a-z0-9\s]/g, "");
      
      const words = val.split(/\s+/).filter(Boolean);
      if (words.length >= 2) {
        // Handle names like "Mike Trout", "Trout, Mike", "Michael J. Trout"
        // Sort all name components alphabetically.
        // This resolves "Mike Trout", "Trout Mike", "Trout M", etc. if initials are handled
        // For initials like "M.", we just have "m" now.
        // We'll keep all words > 1 char if possible, or all words if they are all small
        const sorted = words.sort().join(" ");
        val = sorted;
      }
      
      // Remove common suffixes that AI might inconsistently include
      val = val.replace(/\s(jr|sr|iii|ii|iv)$/, "");
      return val.replace(/\s+/g, ""); // Final compacting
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

// --- Types ---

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

type Identification = PokemonCardIdentification | YgoCardIdentification | MtgCardIdentification | OnepieceCardIdentification | SportsCardIdentification;

interface UniversalIdentification {
  game: "mtg" | "pokemon" | "yugioh" | "onepiece" | "sports";
  data: Identification;
}

class HealthManager {
  private static status: Record<string, { fails: number, lastFail: number }> = {};
  
  static isHealthy(service: string): boolean {
    const s = this.status[service];
    if (!s) return true;
    if (s.fails < 3) return true;
    if (Date.now() - s.lastFail > 5 * 60 * 1000) {
      this.status[service] = { fails: 0, lastFail: 0 };
      return true;
    }
    return false;
  }

  static recordFail(service: string) {
    const s = this.status[service] || { fails: 0, lastFail: 0 };
    s.fails++;
    s.lastFail = Date.now();
    this.status[service] = s;
    console.warn(`[HealthManager] Service ${service} health degraded. Total fails: ${s.fails}`);
  }
}

class RequestDeduplicator {
  private static inProgress = new Set<string>();
  static start(phash: string): boolean {
    if (!phash) return true;
    if (this.inProgress.has(phash)) return false;
    this.inProgress.add(phash);
    return true;
  }
  static end(phash: string) {
    if (phash) this.inProgress.delete(phash);
  }
}

// --- Telemetry & Logging ---

const logTelemetry = async (client: any, data: {
  user_id?: string;
  game?: string;
  method: 'ocr' | 'phash' | 'semantic' | 'ai' | 'expert_pass';
  latency_ms: number;
  confidence: number;
  card_name?: string;
  card_set?: string;
  phash?: string;
  metadata?: any;
}) => {
  try {
    const { error } = await client.from("scan_telemetry").insert({
      user_id: data.user_id,
      game: data.game,
      method: data.method,
      latency_ms: data.latency_ms,
      confidence: data.confidence,
      card_name: data.card_name,
      card_set: data.card_set,
      phash: data.phash,
      metadata: data.metadata || {},
    });
    if (error) console.warn("[scan-card] Telemetry logging error:", error);
  } catch (err) {
    console.error("[scan-card] Failed to log telemetry:", err);
  }
};

// Duplicate classes and logAudit removed in favor of clean section above

async function fetchWithTimeout(url: string, options: any, timeoutMs = 25000) {
  const serviceName = new URL(url).hostname;
  if (!HealthManager.isHealthy(serviceName)) {
    console.warn(`[scan-card] Circuit Breaker OPEN for ${serviceName}. Skipping request.`);
    throw new Error(`Service ${serviceName} is currently unavailable (Circuit Breaker)`);
  }

  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    if (!response.ok && response.status >= 500) HealthManager.recordFail(serviceName);
    return response;
  } catch (err) {
    HealthManager.recordFail(serviceName);
    throw err;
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

  let phash: string | null | undefined;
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

    const body = await req.json();
    const parseResult = ScanRequestBodySchema.safeParse(body);

    if (!parseResult.success) {
      console.error("[scan-card] Invalid request body:", parseResult.error);
      return new Response(JSON.stringify({ error: "Invalid request body", details: parseResult.error }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const result = parseResult.data;
    const { image, game, ocrResult } = result;
    phash = result.phash;
    const serviceClient = getServiceClient();

    // Phase 10: Request Deduplication
    if (phash && !RequestDeduplicator.start(phash)) {
      console.log(`[scan-card] Deduplicating request for phash: ${phash}`);
      return new Response(JSON.stringify({ error: "Request already in progress", deduplicated: true }), {
        status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Phase 5: Distributed Rate Limiting (Supabase-backed)
    const quotaResult = await checkUserQuota(serviceClient, user.id);
    if (!quotaResult.allowed) {
      return new Response(JSON.stringify({ error: quotaResult.error }), {
        status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

      // --- Phase 3 & 5: Global Scan Shortcut ---
      const globalMatchResult = await findGlobalScanMatch(serviceClient, phash, ocrResult, game);
      if (globalMatchResult) {
        const { data: globalMatch, method } = globalMatchResult;
        console.log(`[scan-card] Instant global match found (${method}), bypassing AI for: ${globalMatch.card_name}`);
        
        const responseBody = {
          candidates: [{
            card_id: globalMatch.id,
            card_name: globalMatch.card_name,
            card_image_url: globalMatch.card_image_url || "",
            card_set: globalMatch.card_set || "",
            card_number: globalMatch.card_number || "",
            rarity: globalMatch.rarity,
            confidence: 0.98,
            prices: globalMatch.estimated_usd ? { usd: String(globalMatch.estimated_usd) } : undefined,
            price_source: method === 'phash' ? "Global History" : "Search Index",
          }],
          detectedGame: globalMatch.game || game,
          tip: method === 'phash' ? "Found in global scan history!" : "Found in search index!"
        };

        await logTelemetry(serviceClient, {
          user_id: user.id,
          game: game,
          method: method as any,
          latency_ms: 0,
          confidence: 0.98,
          card_name: globalMatch.card_name,
          phash: phash || undefined,
        });

        return new Response(JSON.stringify(responseBody), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      // Phase 6: Server-Side Quality Validation
      if (image.length < 8000) {
        console.error(`[scan-card] Image payload too small: ${image.length} bytes`);
        return new Response(JSON.stringify({ error: "Image quality too low" }), {
          status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

    console.log(`[scan-card] Request from ${user.id}. Game: ${game}, OCR Hint: ${ocrResult?.name || 'none'}`);

    if (!image) {
      console.error("[scan-card] No image provided in request body");
      return new Response(JSON.stringify({ error: "No image provided" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let identifications: Identification[] = [];
    const detectedGame: string = game;
    const parsed: any = { tip: "Local OCR used" };

    // --- Identification Logic (Sovereign) ---
    const hasHeuristicMatch = ocrResult && ocrResult.name && ocrResult.name.length > 2 && game !== 'sports';

    if (hasHeuristicMatch) {
      console.log(`[scan-card] Using OCR heuristic for: "${ocrResult.name}"`);
      identifications = [{
        name: ocrResult.name,
        confidence: 0.9,
        set: ocrResult.setInfo,
      } as any];

      await logTelemetry(serviceClient, {
        user_id: user.id,
        game: game,
        method: 'ocr',
        latency_ms: 0,
        confidence: 0.9,
        card_name: ocrResult.name,
        phash: phash || undefined,
      });
    } else {
      console.log(`[scan-card] No heuristic match found. Signaling Manual Fallback.`);
      return new Response(JSON.stringify({
        candidates: [],
        detectedGame: game,
        is_manual_fallback: true,
        ocr_hint: ocrResult?.name || "",
        tip: "No automatic match found. Please use manual search."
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
              card_set: candidate.card_set, scanned_by: user.id, phash: phash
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
        try {
          const pkmnRes = await fetchWithTimeout(`https://api.pokemontcg.io/v2/cards?q=name:"${encodeURIComponent(id.name)}"`, {}, 15000);
          if (pkmnRes.ok) {
            const pkmnData = await pkmnRes.json();
            const card = pkmnData.data?.[0];
            if (card) {
              const candidate = {
                card_id: card.id, card_name: card.name,
                card_image_url: card.images?.small || "",
                card_set: card.set?.name || id.set || "",
                card_number: card.number || id.number || "",
                card_type: "Pokémon", rarity: card.rarity || id.rarity || "",
                confidence: id.confidence || 0.5,
                prices: card.tcgplayer?.prices?.holofoil?.market ? { usd: card.tcgplayer.prices.holofoil.market } : undefined,
                price_source: card.tcgplayer?.prices?.holofoil?.market ? "PokemonTCG.io" : null,
              };
              candidates.push(candidate);
              logGlobalScan(getServiceClient(), {
                game: "pokemon", card_name: candidate.card_name, card_image_url: candidate.card_image_url,
                card_set: candidate.card_set, card_number: candidate.card_number, rarity: candidate.rarity,
                scanned_by: user.id, phash: phash
              });
              continue;
            }
          }
        } catch (err) { console.warn("[scan-card] PKMN error:", err); }

        const candidate = {
          card_id: `pkmn-${crypto.randomUUID()}`,
          card_name: id.name, card_image_url: "", card_set: id.set || "",
          card_number: id.number || "", card_type: "Pokémon", rarity: id.rarity || "",
          confidence: id.confidence || 0.5,
          prices: (id as any).estimated_usd ? { usd: (id as any).estimated_usd } : undefined,
          price_source: (id as any).estimated_usd ? "Heuristic" : null,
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
                  price_source: card.market_price ? "OPTCGAPI" : "Heuristic",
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
      candidates.push(fallback);
    }

    return new Response(JSON.stringify({
      candidates,
      detectedGame,
      tip: parsed.tip || null
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e: any) {
    console.error("[scan-card] FATAL ERROR:", e);
    return new Response(JSON.stringify({
      error: e.message || "Unknown error",
      details: e.stack
    }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } finally {
    if (phash) RequestDeduplicator.end(phash);
  }
});
