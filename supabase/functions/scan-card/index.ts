import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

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
  rarity?: string;
  confidence: number;
}

interface MtgCardIdentification {
  name: string;
  set: string;
  number: string;
  type: string;
  mana_cost: string;
  color_identity: string[];
  rarity?: string;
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
  rarity?: string;
  confidence: number;
}

type Identification = YgoCardIdentification | MtgCardIdentification | OnepieceCardIdentification;

const systemPrompts: Record<string, string> = {
  mtg: `You are a Magic: The Gathering card identifier. Given an image of an MTG card, extract:
- Card name (exactly as printed)
- Set name
- Collector number
- Card type (Creature, Instant, Sorcery, Enchantment, Artifact, Planeswalker, Land)
- Mana cost (e.g. "{2}{W}{U}")
- Color identity (array of W, U, B, R, G)
- Rarity (Mythic Rare, Rare, Uncommon, Common)

Respond with ONLY valid JSON: {"name": "...", "set": "...", "number": "...", "type": "...", "mana_cost": "...", "color_identity": ["W"], "rarity": "...", "confidence": 0.0-1.0}
If you can identify multiple possible cards, return an array of objects.
IMPORTANT: Even if the image is blurry or partially obscured, do your best to identify the card. Provide your best guess with a lower confidence score rather than refusing.`,

  yugioh: `You are a Yu-Gi-Oh! card identifier. Given an image of a Yu-Gi-Oh! card, extract:
- Card name (exactly as printed)
- Card type (Monster, Spell, Trap, or subtypes like Fusion Monster, Synchro Monster, Xyz Monster, Link Monster)
- Attribute (DARK, LIGHT, WATER, FIRE, EARTH, WIND, DIVINE) — for monsters only
- Level/Rank (number) — for monsters only
- ATK and DEF values — for monsters only
- Monster type/race (e.g. Warrior, Spellcaster, Dragon)
- Passcode (8-digit number, usually in the bottom-left corner)
- Set Code (e.g., LOB-001, SDY-006, located below the image on the right)
- Rarity (Common, Rare, Super Rare, Ultra Rare, Secret Rare, etc.)

VISUAL CUES & OCR TIPS: 
- Purple=Fusion, White=Synchro, Black=Xyz, Blue=Link, Dark Blue=Ritual
- Split-tone (Monster/Green)=Pendulum
- OCR CONFUSIONS: Look closely at small text. "0" can look like "8", "D" like "O", "1" like "I".
- Bracketed text [Type / Subtype] is the MOST reliable source of truth.

Respond with ONLY valid JSON: {"name": "...", "type": "...", "attribute": "...", "level": N, "atk": N, "def": N, "race": "...", "passcode": "...", "set_code": "...", "rarity": "...", "confidence": 0.0-1.0}
If you can identify multiple possible cards, return an array of objects.
IMPORTANT: Even if the image is blurry or partially obscured, do your best to identify the card. Provide your best guess with a lower confidence score rather than refusing.`,

  onepiece: `You are a One Piece TCG card identifier. Given an image of a One Piece card, extract:
- Card name (exactly as printed)
- Card ID (e.g., OP01-001, ST01-001, printed on the card)
- Card type (Leader, Character, Event, Stage, DON!!)
- Color (Red, Blue, Green, Purple, Black, Yellow — can be multi-color)
- Cost (DON!! cost number)
- Power (number, for Characters and Leaders)
- Counter value (number, if present: +1000 or +2000)
- Rarity (L, SR, R, UC, C)

VISUAL CUES:
- Red border = Red, Blue border = Blue, Green border = Green, Purple border = Purple, Black border = Black, Yellow border = Yellow
- Leaders have a unique wider card frame
- Card ID is in the bottom-left corner (e.g., OP01-001)
- Counter value is shown with a shield icon

Respond with ONLY valid JSON: {"name": "...", "card_id": "...", "type": "...", "color": "...", "cost": N, "power": N, "counter": N, "rarity": "...", "confidence": 0.0-1.0}
If you can identify multiple possible cards, return an array of objects.
IMPORTANT: Even if the image is blurry or partially obscured, do your best to identify the card. Provide your best guess with a lower confidence score rather than refusing.`,
};

const gameLabels: Record<string, string> = {
  mtg: "Magic: The Gathering",
  yugioh: "Yu-Gi-Oh!",
  onepiece: "One Piece TCG",
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function buildNonBlockingFallback(game: string, reason: string): Record<string, unknown> {
  return {
    card_id: `pending-${crypto.randomUUID()}`,
    card_name: "Unknown Card",
    card_image_url: "",
    card_set: "",
    card_number: "",
    card_type: game === "mtg" ? "Creature" : game === "onepiece" ? "Character" : "Monster",
    energy_type: "",
    description: reason,
    confidence: 0.2,
  };
}

async function requestAiIdentification(payload: unknown, apiKey: string) {
  let lastStatus = 500;
  let lastBody = "Unknown AI gateway error";

  for (let attempt = 1; attempt <= 3; attempt++) {
    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (aiResponse.ok) {
      return { ok: true as const, data: await aiResponse.json() };
    }

    const errorBody = await aiResponse.text();
    lastStatus = aiResponse.status;
    lastBody = errorBody;
    console.error(`[scan-card] AI gateway error: attempt=${attempt}, status=${lastStatus}, body=${errorBody}`);

    if ((lastStatus === 429 || lastStatus >= 500) && attempt < 3) {
      await sleep(350 * attempt);
      continue;
    }

    break;
  }

  return { ok: false as const, status: lastStatus, body: lastBody };
}

function getSpecificYgoType(type: string = ""): string {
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
}

async function lookupYugioh(identifications: YgoCardIdentification[]): Promise<Record<string, unknown>[]> {
  const candidates: Record<string, unknown>[] = [];
  for (const id of identifications.slice(0, 3)) {
    try {
      let ygoData: { data?: any[] } | null = null;
      if (id.passcode && id.passcode.length === 8 && !id.passcode.startsWith("0000")) {
        const passRes = await fetch(`https://db.ygoprodeck.com/api/v7/cardinfo.php?id=${id.passcode}`);
        if (passRes.ok) ygoData = await passRes.json();
        else await passRes.text();
      }
      if (!ygoData?.data?.[0]) {
        const nameRes = await fetch(`https://db.ygoprodeck.com/api/v7/cardinfo.php?fname=${encodeURIComponent(id.name)}`);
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
              return { card: a, score };
            });
            ygoData = { data: [scoredResults.sort((a, b) => b.score - a.score)[0].card] };
          }
        } else {
          await nameRes.text();
        }
      }
      const card = ygoData?.data?.[0];
      if (card) {
        const ygoPrice = card.card_prices?.[0];
        const matchedSet = id.set_code
          ? card.card_sets?.find((s: any) => s.set_code?.toLowerCase().includes(id.set_code!.toLowerCase()))
          : card.card_sets?.[0];

        candidates.push({
          card_id: String(card.id), card_name: card.name,
          card_image_url: card.card_images?.[0]?.image_url_small || "",
          card_set: id.set_code || (matchedSet?.set_code ?? ""), card_number: "",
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
          rarity: matchedSet?.set_rarity || "",
          prices: ygoPrice ? {
            tcgplayer: ygoPrice.tcgplayer_price || undefined,
            cardmarket: ygoPrice.cardmarket_price || undefined,
            ebay: ygoPrice.ebay_price || undefined,
            amazon: ygoPrice.amazon_price || undefined,
            coolstuffinc: ygoPrice.coolstuffinc_price || undefined,
          } : undefined,
        });
      }
    } catch (e) {
      console.error("[scan-card] YGO lookup error:", e);
    }
  }
  return candidates;
}

async function lookupOnepiece(identifications: OnepieceCardIdentification[]): Promise<Record<string, unknown>[]> {
  const candidates: Record<string, unknown>[] = [];
  for (const id of identifications.slice(0, 3)) {
    try {
      if (id.card_id) {
        const optcgRes = await fetch(`https://optcgapi.com/api/sets/card/${encodeURIComponent(id.card_id)}/`);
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
              confidence: id.confidence || 0.5,
              prices: { tcgplayer: card.inventory_price || card.market_price || undefined },
            });
          }
        } else {
          await optcgRes.text();
        }
      }
      if (candidates.length === 0 && id.name) {
        const searchRes = await fetch(`https://optcgapi.com/api/allSetCards/`);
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
              confidence: (id.confidence || 0.5) * 0.8,
              prices: { tcgplayer: card.inventory_price || card.market_price || undefined },
            });
          }
        } else {
          await searchRes.text();
        }
      }
      await new Promise(r => setTimeout(r, 100));
    } catch (e) {
      console.error("[scan-card] One Piece lookup error:", e);
    }
  }
  return candidates;
}

async function lookupMtg(identifications: MtgCardIdentification[]): Promise<Record<string, unknown>[]> {
  const candidates: Record<string, unknown>[] = [];
  for (const id of identifications.slice(0, 3)) {
    try {
      const scryfallRes = await fetch(`https://api.scryfall.com/cards/named?fuzzy=${encodeURIComponent(id.name)}`);
      if (scryfallRes.ok) {
        const card = await scryfallRes.json();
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
          } : undefined,
        });
      } else {
        await scryfallRes.text();
      }
      await new Promise(r => setTimeout(r, 100));
    } catch (e) {
      console.error("[scan-card] MTG lookup error:", e);
    }
  }
  return candidates;
}

function buildFallback(game: string, id: Identification): Record<string, unknown> {
  const fallback: Record<string, unknown> = {
    card_id: `manual-${crypto.randomUUID()}`, card_name: id.name || "Unknown",
    card_image_url: "", card_set: (id as any).set || "", card_number: (id as any).number || "",
    card_type: (id as any).type || (game === "mtg" ? "Creature" : game === "onepiece" ? "Character" : "Monster"),
    energy_type: "",
    rarity: (id as any).rarity || "",
    confidence: (id.confidence || 0.5) * 0.7,
  };
  if (game === "yugioh") {
    const yid = id as YgoCardIdentification;
    fallback.atk = yid.atk; fallback.def = yid.def; fallback.level = yid.level;
    fallback.attribute = yid.attribute || ""; fallback.card_race = yid.race || "";
  }
  if (game === "mtg") {
    const mid = id as MtgCardIdentification;
    fallback.mana_cost = mid.mana_cost || ""; fallback.color_identity = mid.color_identity || [];
    fallback.cmc = 0; fallback.rarity = ""; fallback.oracle_text = "";
  }
  if (game === "onepiece") {
    const oid = id as OnepieceCardIdentification;
    fallback.attribute = oid.color || ""; fallback.description = "";
  }
  return fallback;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { image, game = "mtg" } = await req.json();
    if (!image) {
      return new Response(JSON.stringify({ error: "No image provided" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    console.log(`[scan-card] Starting scan for game=${game}, image size=${image.length} chars`);

    const aiPayload = {
      model: "google/gemini-2.0-flash",
      messages: [
        { role: "system", content: systemPrompts[game] || systemPrompts.mtg },
        {
          role: "user",
          content: [
            { type: "text", text: `Identify this ${gameLabels[game] || "Magic: The Gathering"} card. Do your best even if the image quality is poor.` },
            { type: "image_url", image_url: { url: image } },
          ],
        },
      ],
    };

    const aiResult = await requestAiIdentification(aiPayload, LOVABLE_API_KEY);
    if (!aiResult.ok) {
      if (aiResult.status === 429) {
        return new Response(JSON.stringify({
          warning: "rate_limited",
          candidates: [buildNonBlockingFallback(game, "Scanner is temporarily rate limited. Try again in a few seconds or manually confirm this card.")],
        }), {
          status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (aiResult.status === 402) {
        return new Response(JSON.stringify({
          warning: "credits_exhausted",
          candidates: [buildNonBlockingFallback(game, "Scanner credits are temporarily unavailable. You can still add the card manually.")],
        }), {
          status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (aiResult.status === 400) {
        return new Response(JSON.stringify({
          warning: "image_unreadable",
          candidates: [buildNonBlockingFallback(game, "Image could not be read clearly. You can retake or manually confirm this card.")],
        }), {
          status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      throw new Error(`AI gateway returned ${aiResult.status}: ${aiResult.body.slice(0, 200)}`);
    }

    const aiData = aiResult.data;
    const content = aiData.choices?.[0]?.message?.content || "";
    console.log(`[scan-card] AI response length=${content.length}`);

    let identifications: Identification[];
    try {
      const cleaned = content.replace(/```json?\n?/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      identifications = Array.isArray(parsed) ? parsed : [parsed];
      console.log(`[scan-card] Parsed ${identifications.length} identification(s): ${identifications.map(i => i.name).join(", ")}`);
    } catch {
      console.warn("[scan-card] Failed to parse AI response as JSON:", content.slice(0, 300));
      return new Response(JSON.stringify({
        warning: "parse_failed",
        candidates: [buildNonBlockingFallback(game, "Could not confidently parse scanner output. Please confirm this card manually.")],
      }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let candidates: Record<string, unknown>[] = [];

    if (game === "yugioh") {
      candidates = await lookupYugioh(identifications as YgoCardIdentification[]);
    } else if (game === "onepiece") {
      candidates = await lookupOnepiece(identifications as OnepieceCardIdentification[]);
    } else {
      candidates = await lookupMtg(identifications as MtgCardIdentification[]);
    }

    // Fallback if no API matches found
    if (candidates.length === 0 && identifications.length > 0) {
      console.log("[scan-card] No API matches, using fallback");
      candidates.push(buildFallback(game, identifications[0]));
    }

    console.log(`[scan-card] Returning ${candidates.length} candidate(s)`);
    return new Response(JSON.stringify({ candidates }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("[scan-card] error:", e);
    return new Response(JSON.stringify({
      error: e instanceof Error ? e.message : "Unknown error",
      details: e instanceof Error ? e.stack : undefined
    }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
