import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { image, game = "pokemon" } = await req.json();
    if (!image) {
      return new Response(JSON.stringify({ error: "No image provided" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const systemPrompts: Record<string, string> = {
      pokemon: `You are a Pokémon TCG card identifier. Given an image of a Pokémon card, extract:
- Card name (exactly as printed)
- Set name
- Card number (e.g. "25/102")
- Card type (Pokémon, Trainer, or Energy)
- Energy type (Fire, Water, Grass, Lightning, Psychic, Fighting, Darkness, Metal, Fairy, Dragon, Colorless)

Respond with ONLY valid JSON: {"name": "...", "set": "...", "number": "...", "type": "...", "energy_type": "...", "confidence": 0.0-1.0}
If you can identify multiple possible cards, return an array of objects.`,

      mtg: `You are a Magic: The Gathering card identifier. Given an image of an MTG card, extract:
- Card name (exactly as printed)
- Set name
- Collector number
- Card type (Creature, Instant, Sorcery, Enchantment, Artifact, Planeswalker, Land)
- Mana cost (e.g. "{2}{W}{U}")
- Color identity (array of W, U, B, R, G)

Respond with ONLY valid JSON: {"name": "...", "set": "...", "number": "...", "type": "...", "mana_cost": "...", "color_identity": ["W"], "confidence": 0.0-1.0}
If you can identify multiple possible cards, return an array of objects.`,

      yugioh: `You are a Yu-Gi-Oh! card identifier. Given an image of a Yu-Gi-Oh! card, extract:
- Card name (exactly as printed)
- Card type (Monster, Spell, Trap, or subtypes like Fusion Monster, Synchro Monster, Xyz Monster, Link Monster)
- Attribute (DARK, LIGHT, WATER, FIRE, EARTH, WIND, DIVINE) — for monsters only
- Level/Rank (number) — for monsters only
- ATK and DEF values — for monsters only
- Monster type/race (e.g. Warrior, Spellcaster, Dragon)
- Passcode (8-digit number, usually in the bottom-left corner)
- Set Code (e.g., LOB-001, SDY-006, located below the image on the right)

VISUAL CUES & OCR TIPS: 
- Purple=Fusion, White=Synchro, Black=Xyz, Blue=Link, Dark Blue=Ritual
- Split-tone (Monster/Green)=Pendulum
- OCR CONFUSIONS: Look closely at small text. "0" can look like "8", "D" like "O", "1" like "I".
- Bracketed text [Type / Subtype] is the MOST reliable source of truth.

Respond with ONLY valid JSON: {"name": "...", "type": "...", "attribute": "...", "level": N, "atk": N, "def": N, "race": "...", "passcode": "...", "set_code": "...", "confidence": 0.0-1.0}
If you can identify multiple possible cards, return an array of objects.`,
    };

    const gameLabels: Record<string, string> = {
      pokemon: "Pokémon TCG", mtg: "Magic: The Gathering", yugioh: "Yu-Gi-Oh!",
    };

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.0-flash-exp",
        messages: [
          { role: "system", content: systemPrompts[game] || systemPrompts.pokemon },
          {
            role: "user",
            content: [
              { type: "text", text: `Identify this ${gameLabels[game] || "Pokémon TCG"} card:` },
              { type: "image_url", image_url: { url: image } },
            ],
          },
        ],
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) return new Response(JSON.stringify({ error: "Rate limit exceeded." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      if (aiResponse.status === 402) return new Response(JSON.stringify({ error: "AI credits exhausted." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      throw new Error("AI identification failed");
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices?.[0]?.message?.content || "";

    let identifications: any[];
    try {
      const cleaned = content.replace(/```json?\n?/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      identifications = Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      return new Response(JSON.stringify({ error: "Could not identify card", candidates: [] }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const candidates = [];

    if (game === "yugioh") {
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

      for (const id of identifications.slice(0, 3)) {
        try {
          let ygoData: any;

          // Strategy 1: Passcode Search (Most Accurate)
          if (id.passcode && id.passcode.length === 8 && !id.passcode.startsWith("0000")) {
            const passRes = await fetch(`https://db.ygoprodeck.com/api/v7/cardinfo.php?id=${id.passcode}`);
            if (passRes.ok) {
              ygoData = await passRes.json();
            }
          }

          // Strategy 2: Name Search + Multi-Factor Disambiguation
          if (!ygoData || !ygoData.data?.[0]) {
            const searchName = encodeURIComponent(id.name);
            const nameRes = await fetch(`https://db.ygoprodeck.com/api/v7/cardinfo.php?fname=${searchName}`);
            if (nameRes.ok) {
              const results = await nameRes.json();
              const fullData = results.data || [];

              if (fullData.length === 1) {
                ygoData = { data: [fullData[0]] };
              } else if (fullData.length > 1) {
                // Multi-factor scoring logic
                const scoredResults = fullData.map((a: any) => {
                  let score = 0;
                  // Stats (High Weight)
                  if (a.atk === id.atk) score += 10;
                  if (a.def === id.def) score += 10;
                  // Set Code (Tie-breaker Weight)
                  if (id.set_code && a.card_sets?.some((s: any) => s.set_code?.toLowerCase().includes(id.set_code.toLowerCase()))) score += 15;
                  // Attribute & Race (Medium Weight)
                  if (a.attribute === id.attribute) score += 5;
                  if (a.race === id.race) score += 5;
                  // Level/Scale (Low Weight)
                  if (a.level === id.level) score += 3;
                  if (a.scale === id.level) score += 3; // AI might extract scale as level

                  return { card: a, score };
                });

                const bestMatch = scoredResults.sort((a: any, b: any) => b.score - a.score)[0].card;
                ygoData = { data: [bestMatch] };
              }
            }
          }

          const card = ygoData?.data?.[0];
          if (card) {
            candidates.push({
              card_id: String(card.id),
              card_name: card.name,
              card_image_url: card.card_images?.[0]?.image_url_small || "",
              card_set: id.set_code || "",
              card_number: "",
              card_type: getSpecificYgoType(card.type),
              energy_type: "",
              atk: card.atk,
              def: card.def,
              level: card.level,
              attribute: card.attribute || id.attribute || "",
              card_race: card.race || id.race || "",
              archetype: card.archetype || "",
              description: card.desc || "",
              pendulum_scale: card.scale || null,
              pendulum_text: card.pend_desc || "",
              link_value: card.linkval || null,
              link_markers: card.linkmarkers || [],
              legalities: card.banlist_info || {},
              raw_type: card.type || "",
              frame_type: card.frameType || "",
              artist: card.misc_info?.[0]?.artist || "",
              confidence: id.confidence || 0.5,
            });
          }
        } catch { /* skip */ }
      }
    } else if (game === "mtg") {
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
              loyalty: card.loyalty || null,
              defense_stats: card.defense || null,
              watermark: card.watermark || "",
              artist: card.artist || "",
              confidence: id.confidence || 0.5,
            });
          }
          await new Promise(r => setTimeout(r, 100));
        } catch { /* skip */ }
      }
    } else {
      for (const id of identifications.slice(0, 3)) {
        try {
          const tcgResponse = await fetch(`https://api.pokemontcg.io/v2/cards?q=name:"${encodeURIComponent(id.name)}"&pageSize=1`);
          if (tcgResponse.ok) {
            const tcgData = await tcgResponse.json();
            const card = tcgData.data?.[0];
            if (card) {
              candidates.push({
                card_id: card.id, card_name: card.name,
                card_image_url: card.images?.small || "",
                card_set: card.set?.name || "", card_number: card.number || "",
                card_type: card.supertype || "", energy_type: card.types?.[0] || "Colorless",
                hp: card.hp || "",
                abilities: card.abilities || [],
                attacks: card.attacks || [],
                weaknesses: card.weaknesses || [],
                retreat_cost: card.retreatCost?.length || 0,
                evolves_from: card.evolvesFrom || "",
                subtypes: card.subtypes || [],
                resistances: card.resistances || [],
                legalities: card.legalities || {},
                rules: card.rules || [],
                regulation_mark: card.regulationMark || "",
                ancient_trait: card.ancientTrait || null,
                artist: card.artist || "",
                confidence: id.confidence || 0.5,
              });
            }
          }
        } catch { /* skip */ }
      }
    }

    // Fallback
    if (candidates.length === 0 && identifications.length > 0) {
      const id = identifications[0];
      const fallback: any = {
        card_id: `manual-${Date.now()}`, card_name: id.name || "Unknown",
        card_image_url: "", card_set: id.set || "", card_number: id.number || "",
        card_type: id.type || (game === "mtg" ? "Creature" : game === "yugioh" ? "Monster" : "Pokémon"),
        energy_type: id.energy_type || "Colorless",
        confidence: (id.confidence || 0.5) * 0.7,
      };
      if (game === "yugioh") { fallback.atk = id.atk; fallback.def = id.def; fallback.level = id.level; fallback.attribute = id.attribute || ""; fallback.card_race = id.race || ""; }
      if (game === "mtg") { fallback.mana_cost = id.mana_cost || ""; fallback.color_identity = id.color_identity || []; fallback.cmc = 0; fallback.rarity = ""; fallback.oracle_text = ""; }
      candidates.push(fallback);
    }

    return new Response(JSON.stringify({ candidates }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("scan-card error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
