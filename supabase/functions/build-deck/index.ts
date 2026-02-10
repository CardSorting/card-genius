import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// ─── GAME-SPECIFIC META KNOWLEDGE ───
// Deep competitive knowledge baked directly into prompts so AI produces tournament-caliber decks

const YGO_META_KNOWLEDGE = `
MODERN YU-GI-OH! META AWARENESS:
You have encyclopedic knowledge of Yu-Gi-Oh! spanning all eras. Apply it:

ARCHETYPE RECOGNITION — Identify cards belonging to the same archetype family:
- Named archetypes (e.g., "Blue-Eyes", "Dark Magician", "Branded", "Tearlaments", "Kashtira", "Labrynth")
- Attribute/Type tribes (DARK Warrior, LIGHT Fairy, WATER Aqua)
- Mechanic-based themes (Synchro climbers, Xyz rank ladders, Link climbing, Pendulum scales, Fusion spam)
- Legacy support (Retrain cards that name classic monsters)

CREATIVE DECK CONCEPTS TO CONSIDER:
- Turbo: Focus on one boss monster, max search/summon consistency to reach it turn 1
- Toolbox: Varied Extra Deck accessed via generic materials — adapt to any board
- Going-First vs Going-Second: Optimize for setting up interruptions OR breaking boards
- Hybrid Engines: Combine 2 small archetype engines (e.g., Branded + Despia, Dogmatika + Invoked)
- Anti-Meta: Use floodgates and simple beaters to counter complex combo decks
- Graveyard Toolbox: Treat GY as second hand — prioritize dump + revive effects
- Rank-Up / Link Climbing: Build ladders from small monsters to powerful Extra Deck bosses
- Chain Burn / Mystic Mine Stall: Alternate win conditions via effect damage or deckout
- Pendulum OTK: Use scales to mass-summon and overwhelm in one turn
- Ritual Toolbox: Impcantation or Drytron engines to enable any Ritual monster

CARD EVALUATION PRIORITIES:
1. 1-card starters (cards that begin combos alone) — PREMIUM
2. Searchers (add from deck to hand) — ESSENTIAL for consistency
3. Extenders (special summon from hand/GY/banish) — enables longer combos
4. Hand traps (Ash Blossom, Effect Veiler, Maxx "C", Nibiru, Ghost Ogre) — disruption from hand
5. Non-targeting non-destroying removal (Kaijus, Lava Golem, Sphere Mode) — beats protection
6. Quick-play spells and counter traps — chain-link advantage
7. Continuous spells/traps that generate value each turn — grind game
8. Recovery cards (Monster Reborn, Call of the Haunted types) — extend games

RATIO SCIENCE:
- Main deck starters: 6-10 (you need to see one in opening hand)
- Hand traps/disruption: 6-12 (more = safer going second)
- Board breakers (going second): 3-6 (Lightning Storm, Dark Ruler, Raigeki)
- Extenders: 4-8
- Garnets (cards you never want to draw but need in deck): minimize to 0-2
- Bricks: identify cards that are dead in hand and CUT them`;

const MTG_META_KNOWLEDGE = `
MODERN MAGIC: THE GATHERING META AWARENESS:
You have deep knowledge of MTG across all formats. Apply it:

ARCHETYPE DISCOVERY — Look beyond labels for emergent strategies:
- Aristocrats: Sacrifice synergy (Blood Artist, Zulaport Cutthroat + sac outlets + tokens)
- Spellslinger: Instants/sorceries matter (Guttersnipe, Young Pyromancer, Archmage Emeritus)
- +1/+1 Counters: Proliferate, Hardened Scales, modular creatures
- Enchantress: Enchantment density + draw triggers (Sythis, Enchantress's Presence)
- Voltron: One creature + auras/equipment to kill in commander damage
- Reanimator: Dump big creatures, reanimate cheaply (Animate Dead, Reanimate)
- Landfall: Land ETB triggers (Omnath, Lotus Cobra, Scute Swarm)
- Wheels: Forced discard + draw (Windfall, Notion Thief, Smothering Tithe combo)
- Storm: Chain cheap spells + storm copies (Grapeshot, Tendrils of Agony)
- Stax: Tax/denial effects (Thalia, Drannith Magistrate, Rule of Law)
- Superfriends: Planeswalker density + proliferate
- Infect: Poison counter kills in 10, not 20 — explosive with pump spells
- Dredge: Self-mill engine using dredge mechanic
- Blink/Flicker: ETB abuse with Restoration Angel, Ephemerate, Thassa
- Cascade: Free spells off cascade triggers
- Tribal Lords: Shared creature type with anthem/buff lords

MANA BASE SCIENCE:
- 1 color: 20-22 lands (aggro), 24-26 (control)
- 2 colors: 22-24 lands, need 8+ dual sources per color
- 3 colors: 24-26 lands, prioritize triomes, shocks, fetches
- 4-5 colors: 26+ lands, heavy fixing, consider green ramp
- Commander: 36-38 lands + 8-10 ramp sources for consistency
- Utility lands: Include 2-4 (cycling, creature lands, card draw)
- RULE: If your curve tops at 4+ CMC, you need 24+ lands minimum

CURVE DISTRIBUTION (60-card):
- Aggro: 12+ at 1CMC, 10+ at 2CMC, 6 at 3CMC, 2-4 at 4+
- Midrange: 4-6 at 1, 8-10 at 2, 8-10 at 3, 6-8 at 4-5, 2-4 at 6+
- Control: 4-6 at 1-2 (interaction), 6-8 at 3-4 (answers), 4-6 at 5+ (finishers)

CARD EVALUATION:
1. Card advantage engines — cards that draw more cards or generate 2-for-1s
2. Efficient removal — 1-2 mana answers to 3-5 mana threats
3. Modal/flexible cards — cards with choices are premium (Charms, MDFCs)
4. Threats that protect themselves — hexproof, indestructible, ward
5. Mana sinks — things to do with excess mana in late game
6. Graveyard interaction — flashback, escape, eternalize add resilience
7. Instant-speed plays — holding up mana for interaction or flash threats`;

const POKEMON_META_KNOWLEDGE = `
MODERN POKÉMON TCG META AWARENESS:
You have deep knowledge of Pokémon TCG competitive play. Apply it:

ARCHETYPE DISCOVERY — Look for these patterns in collections:
- Single-Prize Aggro: Non-V/ex attackers that trade favorably (Lost Box, Lunatone/Solrock)
- Big Basics: V/VMAX/ex attackers that hit hard without evolution
- Stage 2 Control: Fully evolved Pokémon with powerful Abilities + healing
- Spread Damage: Bench snipers + damage counter movers (Inteleon line, Kyogami)
- Ability Lock: Shut down opponent Abilities (Path to the Peak, Garbodor)
- Item Lock: Prevent Trainer use (Vileplume, Seismitoad-EX patterns)
- Mill/Control: Deck opponent out with resource denial
- Turbo Engine: Max energy acceleration for expensive attacks turn 1-2
- Toolbox: Multiple single-copy attackers for different matchups
- Lost Zone: Cards that use the Lost Zone as a resource
- Rapid Strike / Single Strike: Battle style synergy cards

CONSISTENCY ENGINE — Every good deck needs:
- 4 Professor's Research / Professor Sycamore (or equivalent draw-7)
- 2-4 Boss's Orders / Lysandre (gust effect to KO bench Pokémon)
- 4 Ultra Ball / Nest Ball / Level Ball (Pokémon search)
- 2-3 Rare Candy (if running Stage 2 lines — skip Stage 1)
- 2-4 Switch / Escape Rope (mobility)
- 1-2 Pal Pad (recover Supporters)
- 0-4 Battle VIP Pass (explosive turn 1 bench fill)

ENERGY MATH:
- Single-type deck: 10-12 energy
- Dual-type deck: 12-14 energy (split based on attack costs)
- Energy acceleration present: can run 8-10
- Special energy (Double Turbo, Jet, Gift): count as 1.5x value
- If no energy accel: need 12+ to hit attachments consistently

EVOLUTION LINE RATIOS:
- Basic-Stage 1: 3-2 or 4-3 line
- Basic-Stage 1-Stage 2: 4-3-3 or 4-2-3 (with Rare Candy)
- NEVER include a Stage 2 without its Stage 1 OR Rare Candy
- NEVER have fewer Basics than their evolutions

PRIZE TRADE AWARENESS:
- If your main attacker gives up 2 prizes, you can only lose 3 of them
- 1-prize attackers need 6 KOs to lose — huge advantage
- Mix 1-prize and 2-prize attackers for flexible prize trading`;

// ─── CREATIVE PROMPT ENHANCERS ───

const CREATIVE_ANALYSIS_PREAMBLE = `You are a legendary deck architect — part data analyst, part creative visionary. Your role is to look at a card collection and discover BRILLIANT, unexpected strategies that the player might never think of on their own.

ANALYSIS METHODOLOGY:
1. SCAN for archetype clusters — groups of 3+ cards that share a named archetype, type, attribute, or mechanic
2. IDENTIFY hidden synergies — cards from DIFFERENT archetypes that happen to work together beautifully
3. EVALUATE engine potential — do they have the draw/search power to make a strategy consistent?
4. CONSIDER unconventional builds — sometimes the best deck isn't the obvious one
5. RANK by both power AND fun factor — suggest at least one "creative/spicy" option

YOUR SUGGESTIONS SHOULD BE:
- Specific to THIS collection (reference actual card names)
- Named creatively (evocative names like "Midnight Tribunal" or "Prismatic Avalanche", not generic labels)
- Varied in strategy (don't suggest 3 variants of the same idea)
- Honest about gaps (if the collection is missing key pieces, say so)
- Exciting to read (make the player WANT to try each one)`;

const CREATIVE_BUILD_PREAMBLE = `You are a master deck engineer with the creativity of a rogue deckbuilder and the precision of a tournament champion. You don't just pick good cards — you architect a MACHINE where every piece serves the whole.

DECK PHILOSOPHY:
- A great deck tells a STORY: opening plays set up mid-game engines that build to a decisive endgame
- Every card should answer: "What does this do for me on turns 1-2? Turns 3-4? Late game?"
- Include 2-3 "secret tech" cards that opponents won't expect
- Think about the WORST hand this deck can draw — minimize those scenarios
- Consider what happens when your main plan is disrupted — have Plan B

NAMING CONVENTION:
- Give the deck a memorable, evocative name that captures its soul
- Examples: "Abyssal Reckoning", "Tempest Protocol", "Gilded Automaton", "Crimson Requiem"
- NOT generic names like "Fire Deck" or "Control Build"

STRATEGY NOTES FORMAT:
Provide genuinely useful competitive advice:
• 🎯 Win Condition: How does this deck actually WIN?
• ⚡ Key Combos: 2-3 specific card interactions (name the cards)
• 🃏 Mulligan Guide: What do you NEED in opening hand? What do you ship back?
• 🛡️ Matchup Tips: How to play against aggro? Against control?
• ⚠️ Weaknesses: Be honest about what beats this deck`;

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

    // ─── MODE: ANALYZE ───
    if (mode === "analyze") {
      const { prompt: analyzePrompt, summary: collSummary } = buildAnalyzePrompt(game, format, collection);

      const analyzeResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: analyzePrompt },
            { role: "user", content: `Analyze my collection and discover the 3 most powerful and creative deck strategies I can build:\n\n${collSummary}` },
          ],
          tools: [{
            type: "function",
            function: {
              name: "suggest_decks",
              description: "Return 3 deck strategy suggestions with creative names, detailed strategy, confidence level, and key cards",
              parameters: {
                type: "object",
                properties: {
                  suggestions: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        id: { type: "string", description: "kebab-case id like 'dragon-synchro-otk' or 'blink-etb-value'" },
                        name: { type: "string", description: "Creative evocative deck name like 'Starlight Barrage' or 'Abyssal Reckoning'" },
                        strategy: { type: "string", description: "3-4 sentence explanation: what's the game plan, why these cards work together, what makes it special" },
                        confidence: { type: "string", enum: ["high", "medium", "low"], description: "How complete and competitive is this build with the available cards" },
                        key_cards: { type: "array", items: { type: "string" }, description: "4-6 most important cards for this strategy from the collection" },
                        playstyle: { type: "string", enum: ["aggressive", "control", "combo", "midrange", "toolbox"], description: "Primary playstyle category" }
                      },
                      required: ["id", "name", "strategy", "confidence", "key_cards", "playstyle"],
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

    // ─── MODE: BUILD ───
    if (!archetype && !customPrompt) {
      return new Response(JSON.stringify({ error: "Archetype or custom prompt required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { prompt: systemPrompt, summary: collectionSummary, copyLimit } = buildBuildPrompt(game, format, archetype, customPrompt, collection);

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

    // Validate quantities + fill images
    const ownedMap = new Map(collection.map((c: any) => [c.card_id, c.quantity]));
    const imageMap = new Map(collection.map((c: any) => [c.card_id, c.card_image_url]));
    for (const card of deckResult.cards) {
      const owned = ownedMap.get(card.card_id) || 0;
      card.quantity = Math.min(card.quantity, owned as number, copyLimit);
      if (!card.card_image_url) card.card_image_url = imageMap.get(card.card_id) || "";
    }
    deckResult.cards = deckResult.cards.filter((c: any) => c.quantity > 0);
    deckResult.total_cards = deckResult.cards.reduce((s: number, c: any) => s + c.quantity, 0);

    return new Response(JSON.stringify(deckResult), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("build-deck error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

// ─── HELPER: Build Analyze Prompt ───
function buildAnalyzePrompt(game: string, format: string | undefined, collection: any[]) {
  let summary: string;
  let gameSpecific: string;

  if (game === "yugioh") {
    summary = collection.map((c: any) =>
      `${c.card_name} (${c.card_type}, ATK:${c.atk ?? "?"}, DEF:${c.def ?? "?"}, Lv:${c.level ?? "?"}, Attr:${c.attribute || "?"}, Race:${c.card_race || "?"}, qty:${c.quantity})`
    ).join(", ");
    gameSpecific = `GAME: Yu-Gi-Oh!
${YGO_META_KNOWLEDGE}

Look for: archetype clusters, attribute/type tribes, Extra Deck synergies, hybrid engine potential, anti-meta configurations.`;
  } else if (game === "mtg") {
    summary = collection.map((c: any) =>
      `${c.card_name} (${c.card_type}, ${c.mana_cost || "?"}, colors:${(c.color_identity || []).join("") || "C"}, cmc:${c.cmc || 0}, qty:${c.quantity})`
    ).join(", ");
    gameSpecific = `GAME: Magic: The Gathering${format ? ` (${format})` : ""}
${MTG_META_KNOWLEDGE}

Look for: color pair/wedge/shard synergies, tribal density, keyword concentration, combo piece clusters, commander candidates (if Commander), mana curve viability.`;
  } else {
    summary = collection.map((c: any) =>
      `${c.card_name} (${c.card_type}, ${c.energy_type || "Colorless"}, qty:${c.quantity})`
    ).join(", ");
    gameSpecific = `GAME: Pokémon TCG
${POKEMON_META_KNOWLEDGE}

Look for: complete evolution lines, energy type concentration, Trainer engine completeness, V/VMAX/ex headliners, ability synergy chains, prize trade efficiency.`;
  }

  const prompt = `${CREATIVE_ANALYSIS_PREAMBLE}

${gameSpecific}`;

  return { prompt, summary };
}

// ─── HELPER: Build Build Prompt ───
function buildBuildPrompt(game: string, format: string | undefined, archetype: string | undefined, customPrompt: string | undefined, collection: any[]) {
  let summary: string;
  let copyLimit: number;
  let deckSize: number;
  let gameRules: string;
  let archetypeDesc: string;

  const jsonSchema = `Respond with ONLY valid JSON:
{
  "name": "Creative Evocative Deck Name (NOT generic like 'Fire Deck')",
  "archetype": "archetype-id",
  "strategy_notes": "🎯 Win Condition: ...\\n⚡ Key Combos: ...\\n🃏 Mulligan Guide: ...\\n🛡️ Matchup Tips: ...\\n⚠️ Weaknesses: ...",
  "cards": [{"card_id": "...", "card_name": "...", "card_image_url": "...", "card_type": "...", "quantity": N}],
  "total_cards": N
}`;

  if (game === "yugioh") {
    deckSize = 40;
    copyLimit = 3;
    summary = collection.map((c: any) =>
      `${c.card_name} (${c.card_type}, ATK:${c.atk ?? "?"}, DEF:${c.def ?? "?"}, Lv:${c.level ?? "?"}, Attr:${c.attribute || "?"}, Race:${c.card_race || "?"}, qty:${c.quantity}, id:${c.card_id})`
    ).join("\n");

    archetypeDesc = customPrompt
      ? `CUSTOM REQUEST: "${customPrompt}"
Interpret this creatively. Find the cards in the collection that best serve this vision, even if the connection is indirect. Think like a rogue deckbuilder — surprising card choices that WORK are what make a deck legendary.`
      : `Build a "${archetype}" deck. Apply your knowledge of competitive ${archetype} strategies and adapt them to what's available in this collection. If the collection lacks the perfect cards, find creative alternatives that serve the same role.`;

    gameRules = `${YGO_META_KNOWLEDGE}

RULES:
- AIM FOR EXACTLY 40 cards (minimum for maximum consistency)
- Max 3 copies of any card
- Never exceed owned quantity
- Balance: adjust ratios based on strategy (combo wants more monsters, control wants more traps)
- Identify the ACE MONSTER and build everything to summon/protect/support it`;

  } else if (game === "mtg") {
    deckSize = format === "commander" ? 100 : 60;
    copyLimit = format === "commander" ? 1 : 4;
    summary = collection.map((c: any) =>
      `${c.card_name} (${c.card_type}, mana:${c.mana_cost || "?"}, colors:${(c.color_identity || []).join("") || "C"}, cmc:${c.cmc || 0}, oracle:"${(c.oracle_text || "").slice(0, 120)}", qty:${c.quantity}, id:${c.card_id})`
    ).join("\n");

    archetypeDesc = customPrompt
      ? `CUSTOM REQUEST: "${customPrompt}"
Interpret creatively. Find synergies the player might not see. Think about unexpected card interactions that create powerful engines. A great custom deck surprises even its creator.`
      : `Build a "${archetype}" deck optimized for ${format || "casual"} play. Apply tournament-tested ${archetype} principles adapted to this collection.`;

    gameRules = `${MTG_META_KNOWLEDGE}

RULES:
- Exactly ${deckSize} cards
- Max ${copyLimit} copies of non-basic-land cards
- ${format === "commander" ? "COMMANDER: Singleton. Choose the BEST legendary creature as commander. ALL cards must match commander's color identity. 36-38 lands + 8-10 ramp sources." : `Include appropriate land count for your curve and colors.`}
- Never exceed owned quantity
- READ the oracle text of each card to understand synergies`;

  } else {
    deckSize = 60;
    copyLimit = 4;
    summary = collection.map((c: any) =>
      `${c.card_name} (${c.card_type}, energy:${c.energy_type || "Colorless"}, qty:${c.quantity}, id:${c.card_id})`
    ).join("\n");

    archetypeDesc = customPrompt
      ? `CUSTOM REQUEST: "${customPrompt}"
Build the vision creatively. Find the best attackers, the right support Pokémon, and the perfect Trainer engine to make this concept sing.`
      : `Build a "${archetype}" deck using competitive Pokémon TCG principles. Prioritize consistency and prize trade efficiency.`;

    gameRules = `${POKEMON_META_KNOWLEDGE}

RULES:
- Exactly 60 cards
- Max 4 copies of any non-basic-Energy card
- Ideal ratio: 12-18 Pokémon, 28-35 Trainers, 8-14 Energy (adjust per strategy)
- Never exceed owned quantity
- NEVER include an evolution without its pre-evolution in the deck`;
  }

  const prompt = `${CREATIVE_BUILD_PREAMBLE}

GAME: ${game === "yugioh" ? "Yu-Gi-Oh!" : game === "mtg" ? `Magic: The Gathering${format ? ` (${format})` : ""}` : "Pokémon TCG"}

${gameRules}

${archetypeDesc}

${jsonSchema}`;

  return { prompt, summary, copyLimit };
}
