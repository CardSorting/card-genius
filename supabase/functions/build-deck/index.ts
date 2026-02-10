import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { archetype, collection, game = "pokemon", format, mode = "build", customPrompt } = await req.json();
    if (!collection?.length) {
      return new Response(JSON.stringify({ error: "Collection required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    // --- MODE: ANALYZE - Suggest best archetypes for this collection ---
    if (mode === "analyze") {
      let analyzePrompt: string;
      let collSummary: string;

      if (game === "yugioh") {
        collSummary = collection.map((c: any) =>
          `${c.card_name} (${c.card_type}, ATK:${c.atk ?? "?"}, DEF:${c.def ?? "?"}, Lv:${c.level ?? "?"}, Attr:${c.attribute || "?"}, Race:${c.card_race || "?"}, qty:${c.quantity})`
        ).join(", ");
        analyzePrompt = `You are an expert Yu-Gi-Oh! deck analyst. Analyze this card collection and suggest the 3 best possible deck strategies. Consider: shared archetypes/races, attribute synergies, combo potential, available staples, and competitive viability. For each suggestion include a creative deck name and explain WHY this collection supports that strategy.`;
      } else if (game === "mtg") {
        collSummary = collection.map((c: any) =>
          `${c.card_name} (${c.card_type}, ${c.mana_cost || "?"}, colors:${(c.color_identity || []).join("") || "C"}, cmc:${c.cmc || 0}, qty:${c.quantity})`
        ).join(", ");
        analyzePrompt = `You are an expert Magic: The Gathering deck analyst. Analyze this card collection and suggest the 3 best possible deck strategies${format ? ` for ${format} format` : ""}. Consider: color distribution, mana curve potential, tribal synergies, combo pieces, removal density, and competitive archetypes. For each suggestion include a creative deck name and explain WHY.`;
      } else {
        collSummary = collection.map((c: any) =>
          `${c.card_name} (${c.card_type}, ${c.energy_type || "Colorless"}, qty:${c.quantity})`
        ).join(", ");
        analyzePrompt = `You are an expert Pokémon TCG deck analyst. Analyze this card collection and suggest the 3 best possible deck strategies. Consider: energy type concentration, evolution line completeness, trainer/supporter availability, attack synergies, and competitive viability. For each suggestion include a creative deck name and explain WHY.`;
      }

      const analyzeResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: analyzePrompt },
            { role: "user", content: `Analyze my collection and suggest 3 optimal deck strategies:\n\n${collSummary}` },
          ],
          tools: [{
            type: "function",
            function: {
              name: "suggest_decks",
              description: "Return 3 deck strategy suggestions based on collection analysis",
              parameters: {
                type: "object",
                properties: {
                  suggestions: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        id: { type: "string", description: "kebab-case unique id like 'dragon-synchro-otk'" },
                        name: { type: "string", description: "Creative deck name like 'Starlight Barrage' or 'Tidal Reckoning'" },
                        strategy: { type: "string", description: "2-3 sentence explanation of the strategy and why this collection supports it" },
                        confidence: { type: "string", enum: ["high", "medium", "low"], description: "How well the collection supports this build" },
                        key_cards: { type: "array", items: { type: "string" }, description: "3-5 most important cards for this strategy" }
                      },
                      required: ["id", "name", "strategy", "confidence", "key_cards"],
                      additionalProperties: false
                    }
                  }
                },
                required: ["suggestions"],
                additionalProperties: false
              }
            }
          }],
          tool_choice: { type: "function", function: { name: "suggest_decks" } },
        }),
      });

      if (!analyzeResponse.ok) {
        if (analyzeResponse.status === 429) return new Response(JSON.stringify({ error: "Rate limit exceeded." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        if (analyzeResponse.status === 402) return new Response(JSON.stringify({ error: "AI credits exhausted." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        throw new Error("Analysis failed");
      }

      const analyzeData = await analyzeResponse.json();
      const toolCall = analyzeData.choices?.[0]?.message?.tool_calls?.[0];
      if (toolCall?.function?.arguments) {
        const parsed = JSON.parse(toolCall.function.arguments);
        return new Response(JSON.stringify(parsed), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      throw new Error("AI returned no suggestions");
    }

    // --- MODE: BUILD ---
    if (!archetype && !customPrompt) {
      return new Response(JSON.stringify({ error: "Archetype or custom prompt required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let systemPrompt: string;
    let collectionSummary: string;
    let copyLimit: number;
    let deckSize: number;

    const jsonSchema = `Respond with ONLY valid JSON:
{
  "name": "Creative Thematic Deck Name",
  "archetype": "archetype-id",
  "strategy_notes": "• Win condition: ...\n• Key combos: ...\n• Mulligan priority: ...\n• Matchup tips: ...",
  "cards": [{"card_id": "...", "card_name": "...", "card_image_url": "...", "card_type": "...", "quantity": N}],
  "total_cards": N
}`;

    const expertPreamble = `You are a world-class competitive deck builder with deep knowledge of tournament-level strategies, card interactions, and meta awareness. Your goal is to build the most synergistic, consistent, and powerful deck possible from the cards available.

CRITICAL PRINCIPLES:
1. SYNERGY OVER POWER — A weaker card that synergizes is better than a strong card that doesn't fit
2. CONSISTENCY — Include search/draw cards to find key pieces reliably
3. RATIOS — Every deck needs a proper balance of proactive threats, reactive answers, and resource generation
4. NO FILLER — Every single card must earn its slot with a clear purpose
5. CURVE — Ensure plays at every stage of the game, not just late or early`;

    if (game === "yugioh") {
      deckSize = 40;
      copyLimit = 3;

      collectionSummary = collection.map((c: any) =>
        `${c.card_name} (${c.card_type}, ATK:${c.atk ?? "?"}, DEF:${c.def ?? "?"}, Lv:${c.level ?? "?"}, Attr:${c.attribute || "?"}, Race:${c.card_race || "?"}, qty:${c.quantity}, id:${c.card_id})`
      ).join("\n");

      const archetypeDesc = customPrompt
        ? `The user wants: "${customPrompt}". Interpret their vision creatively and build the best possible deck matching that concept.`
        : `Build a "${archetype}" deck following these guidelines:
- beatdown: High-ATK (1800+), special summon chains, battle tricks, OTK lines
- control: Floodgates, counter traps, continuous denial, grind game
- combo: Engine cards, extenders, Link/Synchro/Xyz ladders, 1-card starters
- stall-burn: Walls, burn effects, LP gain, chain burn pieces
- dark: DARK synergy, Allure targets, GY recursion, banish plays
- light: LIGHT synergy, Honest targets, protection, recovery loops
- tribal: Shared Race support, archetype-specific searchers, boss monsters
- exodia: Maximum draw power, stall, search pieces, LP protection
- mill: Needle Worm-style mills, defensive walls, deck-out win condition`;

      systemPrompt = `${expertPreamble}

GAME: Yu-Gi-Oh!
RULES:
- 40-60 cards (AIM FOR EXACTLY 40 for consistency)
- Max 3 copies of any card
- Balance: ~20 monsters, ~12 spells, ~8 traps (adjust for strategy)
- Never exceed owned quantity
- Identify the BEST monster to build around, then support it

ADVANCED CONSIDERATIONS:
- Include at least 2-3 hand traps or disruption if available (e.g., Effect Veiler, Ash Blossom)
- Prioritize cards that search or special summon from deck
- Graveyard is a resource — GY effects add huge value
- Consider the normal summon carefully — what's worth your 1 per turn?
- Side deck mentality: include versatile removal over narrow answers

${archetypeDesc}

${jsonSchema}`;
    } else if (game === "mtg") {
      deckSize = format === "commander" ? 100 : 60;
      copyLimit = format === "commander" ? 1 : 4;

      collectionSummary = collection.map((c: any) =>
        `${c.card_name} (${c.card_type}, mana:${c.mana_cost || "?"}, colors:${(c.color_identity || []).join("") || "C"}, cmc:${c.cmc || 0}, oracle:"${(c.oracle_text || "").slice(0, 100)}", qty:${c.quantity}, id:${c.card_id})`
      ).join("\n");

      const landCount = format === "commander" ? "36-38" : "22-26";
      const archetypeDesc = customPrompt
        ? `The user wants: "${customPrompt}". Interpret creatively and build the optimal deck matching that concept.`
        : `Build a "${archetype}" deck:
- aggro: CMC avg < 2.5, 25+ creatures, minimal lands (22), reach/burn finishers
- control: 8+ removal, 4+ counters, 3+ wipes, 2-3 finishers, 26 lands
- midrange: Value ETBs, 2-4 CMC sweet spot, flexible answers, 24 lands
- combo: 2-3 card combos, tutors, redundancy, protection, card selection
- ramp: Dorks + ramp spells (8+), 6+ CMC payoffs, card draw to refuel
- tempo: Efficient threats (1-3 CMC) + cheap interaction, tempo-positive plays
- mill: Mill engines, defensive tools, Traumatize effects, alternate win
- tokens: Generators, anthems (+1/+1), Overrun effects, sacrifice synergies`;

      systemPrompt = `${expertPreamble}

GAME: Magic: The Gathering${format ? ` (${format})` : ""}
RULES:
- Exactly ${deckSize} cards
- Max ${copyLimit} copies of non-basic-land cards
- ${format === "commander" ? "COMMANDER: Singleton. Choose a legendary creature commander. ALL cards must match commander's color identity. Include 36-38 lands." : `Include ${landCount} lands appropriate for your color requirements`}
- Never exceed owned quantity

ADVANCED CONSIDERATIONS:
- Mana base: For 2+ colors, prioritize dual lands, avoid color screw
- Curve: Plot your mana curve — most decks want 8+ 1-2 drops
- Card advantage: Include 4-6 sources of card draw or selection
- Interaction: At minimum 3-4 removal spells + 1-2 flexible answers
- Win condition: Have a clear plan to close the game, not just survive
- Synergy packages: Look for 3+ cards that work together as an engine
${format === "commander" ? "- Commander synergy: 10+ cards should directly synergize with your commander" : ""}

${archetypeDesc}

${jsonSchema}`;
    } else {
      deckSize = 60;
      copyLimit = 4;

      collectionSummary = collection.map((c: any) =>
        `${c.card_name} (${c.card_type}, energy:${c.energy_type || "Colorless"}, qty:${c.quantity}, id:${c.card_id})`
      ).join("\n");

      const archetypeDesc = customPrompt
        ? `The user wants: "${customPrompt}". Interpret creatively and build the best possible deck matching that vision.`
        : `Build a "${archetype}" deck:
- fire-aggro: Fire attackers, energy accel, Welder/Blacksmith, OHKO potential
- water-control: Spread damage, ability lock, energy manipulation
- electric-rush: Low-cost attacks, speed energy, hit-and-run
- grass-stall: Healing, high HP, energy denial, timer wins
- psychic-combo: Ability chains, damage counter movement, tech plays
- colorless-balanced: Multi-type flex, Arceus/Normal support, consistency engine
- dragon-power: Multi-energy attackers, Dragon support, high-damage sweeps
- dark-disruption: Hand disruption, prize manipulation, control elements
- metal-tank: Damage reduction, metal coating, slow inevitable pressure`;

      systemPrompt = `${expertPreamble}

GAME: Pokémon TCG
RULES:
- Exactly 60 cards
- Max 4 copies of any non-basic-Energy card
- Ideal ratio: 12-18 Pokémon, 28-35 Trainers, 8-14 Energy
- Never exceed owned quantity

ADVANCED CONSIDERATIONS:
- EVOLUTION LINES: Never include Stage 1/2 without enough Basics (2-3 basics per line)
- DRAW ENGINE: Must include 4+ draw/search Supporters (Professor, Research, Cynthia, etc.)
- BOSS'S ORDERS: Include gust effects if available — they win games
- ENERGY ACCELERATION: Cards that attach extra energy are premium
- RETREAT COSTS: Include Switch/Float Stone effects for mobility
- PRIZE TRADE: Consider how your attackers trade prizes (1-prize vs 2-prize attackers)
- BENCH SITTERS: 2-3 support Pokémon with useful Abilities

${archetypeDesc}

${jsonSchema}`;
    }

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Build a ${customPrompt ? "custom" : archetype}${format ? ` (${format})` : ""} deck from my collection:\n\n${collectionSummary}` },
        ],
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) return new Response(JSON.stringify({ error: "Rate limit exceeded." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      if (aiResponse.status === 402) return new Response(JSON.stringify({ error: "AI credits exhausted." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      throw new Error("AI deck building failed");
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices?.[0]?.message?.content || "";

    let deckResult;
    try {
      const cleaned = content.replace(/```json?\n?/g, "").replace(/```/g, "").trim();
      deckResult = JSON.parse(cleaned);
    } catch {
      return new Response(JSON.stringify({ error: "AI returned invalid response" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Validate quantities
    const ownedMap = new Map(collection.map((c: any) => [c.card_id, c.quantity]));
    for (const card of deckResult.cards) {
      const owned = ownedMap.get(card.card_id) || 0;
      card.quantity = Math.min(card.quantity, owned as number, copyLimit);
    }
    deckResult.cards = deckResult.cards.filter((c: any) => c.quantity > 0);
    deckResult.total_cards = deckResult.cards.reduce((s: number, c: any) => s + c.quantity, 0);

    // Fill missing image URLs
    const imageMap = new Map(collection.map((c: any) => [c.card_id, c.card_image_url]));
    for (const card of deckResult.cards) {
      if (!card.card_image_url) card.card_image_url = imageMap.get(card.card_id) || "";
    }

    return new Response(JSON.stringify(deckResult), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("build-deck error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
