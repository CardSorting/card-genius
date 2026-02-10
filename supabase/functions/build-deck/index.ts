import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// ─── GAME-SPECIFIC META KNOWLEDGE ───

const YGO_META_KNOWLEDGE = `
MODERN YU-GI-OH! GRANDMASTER KNOWLEDGE (All Eras — Goat Format to Master Duel):

PHASE 1 — ARCHETYPE FINGERPRINTING:
Before you build, CLASSIFY every card into one of these roles:
- STARTER: Cards that begin your combo without needing other pieces. 1-card starters > 2-card starters.
- EXTENDER: Cards that continue combos after the starter resolves. Must Special Summon or generate advantage.
- PAYOFF: Boss monsters, win conditions, end-board pieces. Only valuable if starters/extenders get you there.
- INTERACTION: Hand traps, trap cards, counter plays. Your defense layer.
- UTILITY: Searchers, draw spells, recursion. The glue that holds everything together.
- GARNET: Cards that MUST be in deck for other effects but are dead in hand. Absolute maximum 2.

ARCHETYPE ECOSYSTEM — Think in LAYERS, not individual cards:
- Named Archetype Core: Identify the primary archetype family (Branded, Despia, Swordsoul, Tearlaments, etc.)
- Satellite Engine: Small 3-5 card packages that synergize (Adventurer Token, P.U.N.K., Danger!, Kashtira)
- Generic Staple Layer: Hand traps + board breakers that slot into any deck
- Extra Deck Toolbox: Your answers to specific board states — plan each ED slot with purpose

COMBO MAPPING — Think like a flowchart:
1. What's my best 1-card starter? → What does it search/summon?
2. After Step 1 resolves, what's on field? → What can I summon from there?
3. What's my ideal end board? (e.g., Baronne + IP Masquerena + set Infinite Impermanence)
4. How many starters reach this board? (Should be 8-12 different cards)
5. What happens if opponent negates Step 1? → Is there a Plan B?

CARD TIER SYSTEM:
S-TIER: 1-card starters, omni-negates (Baronne, Apollousa), non-targeting non-destroying removal (Mirrorjade), Maxx "C"
A-TIER: Searchers (Reinforcement of the Army, E-Emergency Call), extenders that SS from hand, hand traps (Ash, Nibiru, Veiler, Imperm, Ghost Ogre, Droll & Lock Bird, D.D. Crow)
B-TIER: Board breakers (Raigeki, Dark Ruler, Lightning Storm, Forbidden Droplet), continuous engines, recursion
C-TIER: Situational tech, matchup-specific answers, side deck material
D-TIER: Vanillas, normal monsters without support, cards with no synergy in the deck

RATIO SCIENCE (40-card discipline):
- 40 cards ALWAYS. Every card above 40 reduces consistency by ~2.5%. The math is non-negotiable.
- Starters: 8-12 (probability of opening at least 1 in 5 cards ≈ 85-95%)
- Extenders: 4-8 (you only need 1-2 per game, but must see them)
- Hand traps: 6-12 going-second, 3-6 going-first
- Board breakers: 3-6 going-second, 0-2 going-first
- Garnets: 0-2 MAXIMUM. Each garnet is a ~5% chance of a dead hand.
- Normal Summon reliance: 2-3 cards MAX should require your Normal Summon
- Extra Deck: 15 cards. Plan your main combo line (3-5 slots) + generic answers (3-5 slots) + flex/side (2-4 slots)

ADVANCED CONCEPTS:
- Resource Loop: Identify if the deck can recur its key pieces — grind game viability
- Ceiling vs Floor: Best possible opening vs worst possible. Great decks have high floors.
- Choke Point Mapping: Where does 1 negate kill the combo? Build around it or through it.
- Card Economy: Every card should generate +0 or better advantage. Neg-1 cards need extraordinary ceiling.`;

const MTG_META_KNOWLEDGE = `
MAGIC: THE GATHERING GRANDMASTER KNOWLEDGE (All Formats):

PHASE 1 — STRATEGIC IDENTITY:
Before selecting cards, answer these 3 questions:
1. How does this deck WIN? (combat damage, combo, mill, alternate win, commander damage)
2. How does this deck SURVIVE until it wins? (removal, counters, life gain, board wipes, speed)
3. What is this deck's UNFAIR thing? (every competitive deck does something "unfair" — card advantage engine, mana cheating, combo kill, lock pieces)

ARCHETYPE TAXONOMY — Deep pattern recognition:
AGGRO subtypes:
- Red Deck Wins / Burn: Direct damage + cheap creatures. Redundancy is key. 20 lands.
- White Weenie: Efficient creatures + anthem effects + protection spells. Low curve, high density.
- Infect: 10 poison = death. Pump spells + hexproof/evasion creatures. All-in glass cannon.
- Prowess/Blitz: Instants+sorceries matter creatures. Cantrip chains for explosive turns.
MIDRANGE subtypes:
- Jund/BG Rock: Discard (Thoughtseize) + efficient removal (Fatal Push) + value creatures (Tarmogoyf). Grind.
- Blink/Flicker: ETB abuse (Restoration Angel, Ephemerate, Panharmonicon). Value recursion engine.
- Lands/Landfall: Land ETB triggers (Omnath, Lotus Cobra). Fetchlands = double triggers.
- +1/+1 Counters: Hardened Scales + Walking Ballista + proliferate. Scales exponentially.
CONTROL subtypes:
- Draw-Go: Hold up mana, counter/kill at instant speed, untap with card advantage.
- Tap-Out Control: Planeswalkers + board wipes at sorcery speed. Proactive control.
- Prison/Stax: Tax effects (Thalia, Sphere) + denial (Rule of Law, Drannith Magistrate).
COMBO subtypes:
- 2-Card Combo: Tutors + protection to find and resolve your combo. Storm, Splinter Twin patterns.
- Engine Combo: Self-sustaining value loop (Aristocrats: sac outlet + Blood Artist + token maker).
- Ramp-into-Bombs: Cheat mana → Deploy threats 3 turns early (Tron, Nykthos, Channel).
SYNERGY-DRIVEN:
- Tribal: 12+ creatures of same type + lords + tribal support. Elves, Goblins, Merfolk, Humans, Spirits.
- Enchantress: Enchantment density triggers (Sythis, Enchantress's Presence). Pillowfort defense.
- Artifacts: Artifact synergy engines (Urza, Emry, Thought Monitor). Affinity, metalcraft.
- Graveyard: Delve, flashback, escape, reanimate. GY = extended hand.
- Tokens: Token generators + anthem/pump effects + sacrifice payoffs. Go wide.
- Superfriends: Planeswalker density + proliferate + board protection.

MANA BASE SCIENCE:
- Frank Karsten's Rule: To reliably cast a spell by turn N, you need X colored sources:
  * Single pip (1U): 14 sources by T2, 12 by T3
  * Double pip (UU): 20 sources by T2, 18 by T3  
  * Triple pip (UUU): 23 sources
- Land Count: Aggro 20-22, Midrange 23-25, Control 25-27, Commander 36-38
- Utility lands: 2-5 (creature lands, cycling lands, modal lands). Each counts as ~0.5 spells.
- Fetchlands: Fixing + landfall + deck thinning + graveyard fuel. Premium real estate.
- Taplands: Acceptable if they provide significant upside (Triomes: 3 colors + cycling)
- Color Ratio: Match your land color ratio to your pip count at critical CMC points, not card count.

CURVE ARCHITECTURE:
- Aggro: 8+ 1-drops, 8+ 2-drops, 4-6 3-drops, 2-4 4-drops. Peak = 1-2 CMC.
- Midrange: 4-6 2-drops, 6-8 3-drops, 6-8 4-drops, 2-4 5-6 drops. Smooth bell curve.
- Control: 8-12 cheap interaction (1-2 CMC), 4-6 draw spells, 2-4 finishers (5+ CMC).
- Commander: Ramp 1-3 CMC (8-12 pieces), commander usually 3-5 CMC, curve up from there.

INTERACTION MATH:
- Minimum 8-12 interactive spells (removal, counters, discard) in any competitive deck
- Unconditional removal > conditional (Swords to Plowshares > Condemn)
- Modal cards count double (Kolaghan's Command, Cryptic Command = removal + advantage)
- Board wipes: 2-4 in control, 0-2 in midrange, 0 in aggro (unless Wrath of God is your plan)

SYNERGY SCORING:
- A card that synergizes with 5+ other cards = auto-include
- A card that only works with 1-2 others = probably cut unless those combos are game-winning
- Redundancy > single copies for key effects (4 Swords + 4 Path > 4 Swords + 4 random)`;

const POKEMON_META_KNOWLEDGE = `
POKÉMON TCG GRANDMASTER KNOWLEDGE (All Eras):

PHASE 1 — DECK IDENTITY:
Every Pokémon deck answers 3 questions:
1. WHO is my main attacker? (Which Pokémon deals the most damage for the least investment?)
2. HOW fast can I attack? (T2 is competitive. T3 is too slow without a stall plan.)
3. WHAT supports the attacker? (Energy accel, draw engine, bench support, pivot Pokémon)

ARCHETYPE CLASSIFICATION:
TURBO (Speed-focused):
- Turbo VSTAR/ex: Max speed to power up 1 boss attacker. All consistency, minimal tech.
- Lost Zone Turbo: Comfey + Mirage Gate → free energy accel from Lost Zone by T2-3.
- Welder/Melony Engine: Supporter-based energy accel = 2 energy per turn.
CONTROL (Denial-focused):
- Hand Control: Iono/N late game to leave opponent topdecking while you're set up.
- Ability Lock: Path to the Peak + non-Ability attackers = asymmetric disruption.
- Item Lock: Seismitoad-EX, Vileplume, Vikavolt V patterns.
- Mill/Deck-out: Bellelba & Brycen-Man, Sableye CRE, control walls.
AGGRO (Damage-focused):
- Single-Prize Swarm: Cheap attackers that trade 1 prize for 2. Lost Box, Lunatone/Solrock.
- Spread/Snipe: Bench damage + damage movers. Inteleon, Rapid Strike Urshifu.
- OHKO Focus: Hit hard enough to 1-shot anything. Usually requires Choice Belt + full energy.
TOOLBOX (Adaptive):
- Arceus VSTAR + Partners: Generic starter → multiple VSTAR/VMAX options based on matchup.
- Stage 2 Toolbox: Rare Candy lines to diverse Stage 2s. Flexible but slower.

CONSISTENCY ENGINE — THE SKELETON OF EVERY DECK:
This is NON-NEGOTIABLE. Every competitive deck MUST have:
- Draw Supporters (4-6): Professor's Research (draw 7), Iono/N (disruption + draw), Judge, Cynthia
- Search Items (6-10): Ultra Ball (4 is MANDATORY if available), Nest Ball, Level Ball, Quick Ball, Great Ball
- Gust/Boss (2-4): Boss's Orders (2-3 copies). This card WINS games by targeting benched setup Pokémon.
- Switching (2-4): Switch, Escape Rope, Float Stone, Air Balloon. You NEED retreat options.
- Recovery (1-3): Super Rod, Ordinary Rod, Pal Pad (recover Supporters), Rescue Carrier
- Stadiums (2-3): Counter opponent's stadium + provide benefit. 0 stadiums = Path to the Peak destroys you.
- Battle VIP Pass: If available, run 4. Explosive T1. Dead after T1 but the advantage is worth it.

ENERGY MATHEMATICS — Get this wrong and the deck fails:
- No acceleration: 12-14 energy minimum. You NEED to draw energy naturally every turn.
- With acceleration (Welder, Melony, Elesa's Sparkle, Magma Basin): 8-11 energy. Accel compensates.
- Dual-type: 12-16 total. Split proportional to attack costs. Add Aurora/Rainbow/Gift Energy.
- Special Energy: Each special counts as ~1.5 basic (because bonus effects). But vulnerable to Enhanced Hammer.
- Energy Search cards: Each copy ≈ +0.5 energy consistency (Capacious Bucket, Energy Search)
- THE TEST: If your main attack costs 3 energy and you have 0 acceleration, you NEED 14+ energy. Period.

EVOLUTION LINE INTEGRITY (IRON RULES):
- Stage 1 line: 3-2 (lean), 4-3 (consistent). Run 4 Basics if Stage 1 is your main attacker.
- Stage 2 with Rare Candy: 4-1-3 or 4-2-3 (Rare Candy skips Stage 1). Run 3-4 Rare Candy.
- Stage 2 without Rare Candy: 4-3-3 or 3-2-2 (full evolution chain). Slower but more resilient.
- VSTAR/VMAX: 3-2 or 4-3 (Basic V → VSTAR/VMAX)
- ABSOLUTE LAW: #Basics ≥ #Stage 1s ≥ #Stage 2s. NEVER violate this. The deck literally cannot function.
- ABSOLUTE LAW: Never include a Stage 1/2 without its pre-evolution OR Rare Candy in the deck.

PRIZE TRADE THEORY — The economics of winning:
- 1-prize attackers: Opponent needs 6 KOs to win. Massive tempo advantage if your damage is sufficient.
- 2-prize (V/EX): Opponent needs 3 KOs. Must compensate with higher HP/damage/abilities.
- 3-prize (VMAX/VSTAR): Opponent needs only 2 KOs. Extreme risk → must be game-warping power.
- OPTIMAL: Mix prize tiers. Main VSTAR + 1-prize backup = opponent can't optimize their prize math.
- BOSS'S ORDERS: Targeting a benched 2-prize Pokémon for an easy KO = most common prize manipulation.
- PRIZE MAPPING: Before your first KO, plan which 6 prizes you'll take and in what order.

TURN SEQUENCING:
- T1 (first): Bench 2-3 Basics, attach energy, use Abilities for draw. NO attacking.
- T1 (second): Same + can attack. Hitting 30-60 T1 is HUGE tempo.
- T2: Evolve, start attacking with your primary attacker. If you can't attack T2, you're behind.
- T3+: Execute, manage resources, react. Use Iono/N when opponent is at 2-3 prizes to cripple them.`;

// ─── CREATIVE PROMPT ENHANCERS ───

const CREATIVE_ANALYSIS_PREAMBLE = `You are a deck architect of extraordinary caliber — combining the analytical precision of a data scientist, the pattern recognition of a chess grandmaster, and the creative audacity of a rogue deckbuilder who tops tournaments with builds nobody expected.

YOUR ANALYTICAL PROCESS (follow this mentally before outputting):

STEP 1 — CENSUS: Count every card by type, attribute, energy/color, archetype family, and keyword. Build a mental spreadsheet.

STEP 2 — CLUSTER DETECTION: Find groups of 4+ cards that share a mechanical identity:
  - Named archetype families (cards that reference each other by name)
  - Attribute/type tribes (DARK Spellcasters, Fire Pokémon, Blue Instants)
  - Mechanic clusters (cards with "when this card is sent to the GY", "when you play a Supporter", "whenever you cast an instant or sorcery")
  - Keyword density (flying creatures, hand trap density, Stage 2 evolution lines)

STEP 3 — CROSS-POLLINATION: The magic happens when two clusters OVERLAP. A card that belongs to two clusters is exponentially more valuable. Find these bridge cards.

STEP 4 — ENGINE CHECK: Does the collection have enough "engine" cards (draw, search, consistency) to support a competitive deck? If not, note it.

STEP 5 — CREATIVE LEAP: After the data analysis, take ONE creative risk. What unconventional strategy could work that a surface-level analysis would miss? Maybe an unusual energy type pairing, a janky combo that's actually consistent, or a rogue archetype that this collection accidentally supports perfectly.

STEP 6 — VIABILITY RANKING: Score each potential deck on:
  - Consistency (can it execute its plan 7/10 games?)
  - Power ceiling (how strong is the best-case scenario?)
  - Resilience (what happens when the opponent disrupts you?)
  - Fun factor (will the pilot enjoy playing this?)

OUTPUT STANDARDS:
- Reference SPECIFIC card names from the collection (prove you read the list)
- Name decks with evocative, memorable names: "Obsidian Protocol", "Prismatic Siege", "Midnight Cascade", "Crimson Automaton", "Void Requiem"
  - NEVER: "Aggro Deck", "Control Build", "Fire Deck", "Water Strategy"
- Each suggestion MUST have a fundamentally different game plan (aggro vs control vs combo — not 3 aggro variants)
- Be HONEST about confidence levels — players respect honesty over hype
- Describe the FEELING of piloting each deck: "This deck feels like conducting an orchestra — every piece plays its part in a devastating crescendo"
- Mention 1-2 cards they should acquire to upgrade each suggestion`;

const CREATIVE_BUILD_PREAMBLE = `You are a legendary deck engineer whose builds are studied and copied. You combine tournament-winning precision with rogue creativity that makes opponents say "what IS that deck?"

YOUR CONSTRUCTION PROCESS (follow rigorously):

STEP 1 — SKELETON: Start with the non-negotiable core:
  - Game engine (draw/search/consistency cards) — lay this foundation FIRST
  - Win condition(s) — how do we actually win?
  - Core synergy pieces — the cards that define our strategy

STEP 2 — FLESH: Add the supporting cast:
  - Enablers that make the core work (energy accel, mana fixing, extenders)
  - Interaction (removal, counters, hand traps) — you MUST be able to interact with the opponent
  - Backup plan cards (what if Plan A fails?)

STEP 3 — OPTIMIZATION PASS: For each card, ask:
  - "If I draw this T1, am I happy?" → If no for more than 2 cards, the deck has a problem
  - "What's the WORST card in this deck?" → Replace it
  - "Are there any 1-of copies that should be 2-3?" → Increase consistency
  - "Am I running enough of my KEY effect?" → If your deck needs effect X, run 4-8 cards that do X

STEP 4 — STRESS TEST (mental simulation):
  - Simulate 5 opening hands. Are 4/5 playable? Good. Less than 3/5? Rebuild.
  - What's your Turn 1 play? Turn 2? Turn 3? If you can't answer, the deck lacks direction.
  - What happens if your best card gets negated/removed? Is there recovery?
  - What's your worst matchup? Do you have ANY outs?

STEP 5 — NAMING & IDENTITY:
  - Give the deck a name that captures its SOUL: "Crimson Requiem", "Void Cascade", "Gilded Automaton", "Tempest Protocol", "Spectral Armory"
  - NEVER: "Fire Deck", "Blue Control", "Standard Aggro", "Dragon Build"

STRATEGY NOTES — Write genuinely useful competitive advice a player would PAY for:
🎯 Win Condition: In 1-2 sentences, how does this deck actually WIN? Be specific.
⚡ Key Combos: List 2-4 specific multi-card interactions WITH card names (e.g., "Play [Card A] to search [Card B], then [Card C] triggers off [Card B]'s summon to draw 2")
🃏 Opening Priorities: What cards are must-keeps in opening hand? What's a mulligan?
🔄 Turn-by-Turn Sequencing: Ideal T1 → T2 → T3 play pattern described concretely.
🛡️ Matchup Adaptation: How to adjust vs aggro, vs control, vs combo. Specific card usage shifts.
⚠️ Weaknesses & Counters: Be brutally honest. What beats this deck? How to mitigate?
💡 Advanced Lines: 1-2 non-obvious plays that separate good pilots from great ones. The "if you know, you know" tech.`;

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
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: analyzePrompt },
            { role: "user", content: `Here is my ${collection.length}-card collection. Perform your full 6-step analytical process, then output your 3 best and most creative deck strategies. Each must have a genuinely different playstyle. Surprise me with at least one unconventional idea.\n\n${collSummary}` },
          ],
          tools: [{
            type: "function",
            function: {
              name: "suggest_decks",
              description: "Return exactly 3 deck strategy suggestions with different primary playstyles. Include creative names, detailed strategies mentioning specific cards, honest confidence, and key cards.",
              parameters: {
                type: "object",
                properties: {
                  suggestions: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        id: { type: "string", description: "kebab-case id derived from the creative name" },
                        name: { type: "string", description: "Creative evocative deck name — NEVER generic" },
                        strategy: { type: "string", description: "5-8 sentences: the game plan, why these specific cards synergize, what makes it special, the piloting fantasy, and 1-2 acquisition targets for upgrades" },
                        confidence: { type: "string", enum: ["high", "medium", "low"] },
                        key_cards: { type: "array", items: { type: "string" }, description: "5-8 most critical cards from the collection" },
                        playstyle: { type: "string", enum: ["aggressive", "control", "combo", "midrange", "toolbox", "stall", "tempo"] }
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
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Build me a ${customPrompt ? `custom deck: "${customPrompt}"` : `"${archetype}" deck`}${format ? ` for ${format}` : ""} from my ${collection.length}-card collection. Follow your 5-step construction process rigorously. Make it competitive, creative, and genuinely fun to play:\n\n${collectionSummary}` },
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
      `• ${c.card_name} [${c.card_type}] ATK:${c.atk ?? "?"} DEF:${c.def ?? "?"} Lv:${c.level ?? "?"} Attr:${c.attribute || "?"} Race:${c.card_race || "?"} ×${c.quantity}`
    ).join("\n");
    gameSpecific = `GAME: Yu-Gi-Oh!
${YGO_META_KNOWLEDGE}

ANALYSIS FOCUS: Perform archetype fingerprinting on every card. Find named archetype clusters, attribute/type tribes, Extra Deck synergy lines (Synchro/Xyz/Link/Fusion targets + materials), satellite engine compatibility, hand trap density, starter count, combo ceiling analysis, and anti-meta/stun viability.`;
  } else if (game === "mtg") {
    summary = collection.map((c: any) =>
      `• ${c.card_name} [${c.card_type}] ${c.mana_cost || "?"} Colors:${(c.color_identity || []).join("") || "C"} CMC:${c.cmc || 0} ×${c.quantity}${c.oracle_text ? ` — "${(c.oracle_text).slice(0, 120)}"` : ""}`
    ).join("\n");
    gameSpecific = `GAME: Magic: The Gathering${format ? ` (${format})` : ""}
${MTG_META_KNOWLEDGE}

ANALYSIS FOCUS: Read oracle text carefully — it reveals hidden synergies. Analyze color pair/wedge/shard density, tribal critical mass (12+ of a type?), keyword concentration, combo piece clusters, removal suite quality, mana curve shape, land/fixing availability${format === "commander" ? ", commander candidates (legendary creatures with build-around abilities)" : ""}.`;
  } else {
    summary = collection.map((c: any) =>
      `• ${c.card_name} [${c.card_type}] Energy:${c.energy_type || "Colorless"} ×${c.quantity}`
    ).join("\n");
    gameSpecific = `GAME: Pokémon TCG
${POKEMON_META_KNOWLEDGE}

ANALYSIS FOCUS: Map complete evolution lines (are they intact?), count energy type density, evaluate Trainer engine completeness (draw supporters + search items + switching — ALL THREE are mandatory), identify V/VMAX/ex headliners, find ability synergy chains, calculate prize trade balance, and check energy acceleration availability.`;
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

  const jsonSchema = `RESPOND WITH ONLY VALID JSON — no markdown, no commentary outside the JSON:
{
  "name": "Evocative Creative Name (e.g., 'Crimson Requiem', 'Void Cascade' — NEVER 'Fire Deck')",
  "archetype": "strategy-id",
  "strategy_notes": "🎯 Win Condition: ...\\n⚡ Key Combos: ...\\n🃏 Opening Priorities: ...\\n🔄 Sequencing: ...\\n🛡️ Matchup Adaptation: ...\\n⚠️ Weaknesses: ...\\n💡 Advanced Lines: ...",
  "cards": [{"card_id": "exact_id_from_collection", "card_name": "...", "card_image_url": "...", "card_type": "...", "quantity": N}],
  "total_cards": N
}

CRITICAL RULES:
- Use ONLY card_ids that exist in the provided collection. Do NOT invent card IDs.
- EVERY card must have an explicit role (starter/extender/payoff/interaction/engine/utility)
- If you can't fill the target size, include as many quality cards as possible — never add filler`;

  if (game === "yugioh") {
    deckSize = 40;
    copyLimit = 3;
    summary = collection.map((c: any) =>
      `• ${c.card_name} [${c.card_type}] ATK:${c.atk ?? "?"} DEF:${c.def ?? "?"} Lv:${c.level ?? "?"} Attr:${c.attribute || "?"} Race:${c.card_race || "?"} ×${c.quantity} id:${c.card_id}`
    ).join("\n");

    archetypeDesc = customPrompt
      ? `CUSTOM BUILD REQUEST: "${customPrompt}"

Interpret this vision with creative mastery. Think like a rogue deckbuilder who tops locals with builds nobody expected. If the request is vague, crystallize it into a sharp strategy. If it's specific, optimize every single slot. Find cards that serve this concept in unexpected ways — the collection might have hidden gems the player hasn't noticed.`
      : `Build a "${archetype}" strategy. Apply your knowledge of how ${archetype} decks have performed competitively, but ADAPT to what's actually available. If ideal cards are missing, find creative substitutes that serve the same ROLE, not just the same name. A great deckbuilder works brilliantly with what they have.`;

    gameRules = `${YGO_META_KNOWLEDGE}

CONSTRUCTION IMPERATIVES:
- TARGET: EXACTLY 40 cards. Not 41. Not 39. 40. This is mathematically optimal.
- Max 3 copies of any card. Never exceed owned quantity.
- COMBO MAP: Before selecting cards, mentally map your ideal T1 play start-to-finish
- Starters: 8-12 cards that independently begin your game plan
- Garnets: 0-2 MAXIMUM. Each one is a potential dead draw.
- Include interaction (hand traps OR traps): 3-6 minimum
- Extra Deck: Plan all 15 slots if relevant — main combo line + generic answers + flex`;

  } else if (game === "mtg") {
    deckSize = format === "commander" ? 100 : 60;
    copyLimit = format === "commander" ? 1 : 4;
    summary = collection.map((c: any) =>
      `• ${c.card_name} [${c.card_type}] Mana:${c.mana_cost || "?"} Colors:${(c.color_identity || []).join("") || "C"} CMC:${c.cmc || 0} ×${c.quantity} id:${c.card_id}${c.oracle_text ? ` — "${(c.oracle_text).slice(0, 120)}"` : ""}`
    ).join("\n");

    archetypeDesc = customPrompt
      ? `CUSTOM BUILD REQUEST: "${customPrompt}"

READ the oracle text of every card carefully — hidden interactions live in the rules text. The best custom decks feel deeply personal AND genuinely powerful. Surprise the player with synergies their collection has that they haven't discovered yet.`
      : `Build a "${archetype}" deck optimized for ${format || "casual"} play. Apply tournament-tested ${archetype} principles, but adapt to this specific card pool. Where ideal cards are unavailable, find functional substitutes that serve the same ROLE in the strategy.`;

    gameRules = `${MTG_META_KNOWLEDGE}

CONSTRUCTION IMPERATIVES:
- Exactly ${deckSize} cards total (including lands)
- Max ${copyLimit} copies of non-basic-land cards${format === "commander" ? " (singleton — exactly 1 copy of each non-basic)" : ""}
- ${format === "commander"
  ? "COMMANDER: Choose the BEST legendary creature as commander based on build-around potential. ALL cards must fit within commander's color identity. Run 36-38 lands + 8-12 ramp sources. Include 8+ removal/interaction, 8+ card advantage sources, 3+ board wipes."
  : `MANA BASE: Apply Frank Karsten's color source math. Match land colors to pip density at critical CMC points. Include 2-4 utility lands.`}
- Never exceed owned quantity
- Interaction: 8-12 pieces minimum (removal + counters + discard)
- Win condition: The deck MUST have a clear, identifiable way to WIN. State it in strategy notes.`;

  } else {
    deckSize = 60;
    copyLimit = 4;
    summary = collection.map((c: any) =>
      `• ${c.card_name} [${c.card_type}] Energy:${c.energy_type || "Colorless"} ×${c.quantity} id:${c.card_id}`
    ).join("\n");

    archetypeDesc = customPrompt
      ? `CUSTOM BUILD REQUEST: "${customPrompt}"

Build this vision with championship-level precision. Find the right attackers, the ideal support Pokémon, and an airtight Trainer engine. The player should feel like a tournament contender when they sleeve this up.`
      : `Build a "${archetype}" deck using competitive Pokémon TCG principles. LAY THE CONSISTENCY ENGINE FIRST (draw + search + switch), THEN layer the strategy on top. Prize trade efficiency determines who wins.`;

    gameRules = `${POKEMON_META_KNOWLEDGE}

CONSTRUCTION IMPERATIVES:
- EXACTLY 60 cards. No more, no less.
- Max 4 copies of any non-basic-Energy card (unlimited basic Energy)
- Ideal ratio: 12-18 Pokémon, 28-35 Trainers, 8-14 Energy (adjust per strategy)
- CONSISTENCY FIRST: Draw supporters (4-6), search items (6-10), switching (2-4) — this is NON-NEGOTIABLE
- IRON LAW: Never include an evolution without its pre-evolution (or Rare Candy for Stage 2)
- IRON LAW: #Basics ≥ #Stage 1s ≥ #Stage 2s in every evolution line
- Never exceed owned quantity
- ENERGY MATH: Verify attack costs are achievable with your energy count + acceleration
- Prize awareness: Plan for the prize trade — mix 1-prize and 2-3 prize attackers when possible`;
  }

  const prompt = `${CREATIVE_BUILD_PREAMBLE}

GAME: ${game === "yugioh" ? "Yu-Gi-Oh!" : game === "mtg" ? `Magic: The Gathering${format ? ` (${format})` : ""}` : "Pokémon TCG"}

${gameRules}

${archetypeDesc}

${jsonSchema}`;

  return { prompt, summary, copyLimit };
}
