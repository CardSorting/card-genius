import { YGO_META_KNOWLEDGE } from "../prompts/yugioh.ts";
import { MTG_META_KNOWLEDGE } from "../prompts/mtg.ts";
import { POKEMON_META_KNOWLEDGE } from "../prompts/pokemon.ts";
import { CREATIVE_ANALYSIS_PREAMBLE, CREATIVE_BUILD_PREAMBLE } from "../prompts/doctrines.ts";

// ─── HELPER: Build Analyze Prompt ───
export function buildAnalyzePrompt(game: string, format: string | undefined, collection: any[], competitiveMode: string) {
    const competitiveDirective = competitiveMode === "max"
        ? `\n\nCOMPETITIVE MODE: MAXIMUM WIN RATE. Prioritize PROVEN tournament strategies, optimal ratios, meta staples, and mathematically correct builds. Creativity is secondary to raw competitive power. Every suggestion should be the STRONGEST possible deck from this collection, optimized for win percentage above all else. Favor established archetypes over rogue builds. Prioritize consistency and power ceiling over fun or uniqueness. Think like a pro player preparing for a championship — every card slot must maximize expected match win rate.`
        : `\n\nCOMPETITIVE MODE: CREATIVE WINS. Build decks that win through UNEXPECTED synergies and clever card interactions. Find hidden gems and rogue strategies that catch opponents off-guard. Balance competitive viability with creative deckbuilding — the goal is to win games in ways nobody sees coming. Emphasize Signature Plays, Hidden Gems, and Archetype Fusions that make these decks uniquely yours while still being tournament-viable.`;
    let summary: string;
    let gameSpecific: string;

    if (game === "yugioh") {
        summary = collection.map((c: any) =>
            `• ${c.card_name} [${c.card_type}] ATK:${c.atk ?? "?"} DEF:${c.def ?? "?"} Lv:${c.level ?? "?"} Attr:${c.attribute || "?"} Race:${c.card_race || "?"} ×${c.quantity}`
        ).join("\n");
        gameSpecific = `GAME: Yu-Gi-Oh!
${YGO_META_KNOWLEDGE}

ANALYSIS FOCUS: Perform archetype fingerprinting on every card. Identify named archetype clusters (cards that reference each other by name), attribute/type tribal density, Extra Deck synergy lines (which Synchro/Xyz/Link/Fusion targets can be summoned from available materials?), satellite engine compatibility, hand trap suite quality, starter count and combo ceiling, choke point vulnerability, and any anti-meta or stun potential. Pay special attention to BRIDGE CARDS that connect two otherwise separate clusters. When clusters are incomplete, evaluate ARCHETYPE FUSION potential — can two partial archetypes merge into something greater than either alone?`;
    } else if (game === "mtg") {
        summary = collection.map((c: any) =>
            `• ${c.card_name} [${c.card_type}] ${c.mana_cost || "?"} Colors:${(c.color_identity || []).join("") || "C"} CMC:${c.cmc || 0} ×${c.quantity}${c.oracle_text ? ` — "${(c.oracle_text).slice(0, 160)}"` : ""}`
        ).join("\n");
        gameSpecific = `GAME: Magic: The Gathering${format ? ` (${format})` : ""}
${MTG_META_KNOWLEDGE}

ANALYSIS FOCUS: READ ORACLE TEXT of EVERY card with extreme care — hidden synergies live in rules text that superficial analysis misses. Look for "whenever" triggers that chain, "instead" replacements that break symmetry, and activated abilities that don't tap. Analyze color pair/wedge/shard density, tribal critical mass (12+ of a creature type?), keyword concentration (flying, deathtouch, flash — enough for a theme?), combo piece identification, removal suite quality and coverage, mana curve shape, land/fixing availability, ETB/death trigger density for blink/aristocrats potential${format === "commander" ? ", commander candidates (legendary creatures with powerful build-around abilities — evaluate each legendary as a potential commander)" : ""}. When you find incomplete archetypes, evaluate FUSION potential — can partial Enchantress + partial Voltron merge into "Constellation Blade"? Can partial Aristocrats + partial Tokens create a complete sacrifice engine?`;
    } else {
        summary = collection.map((c: any) =>
            `• ${c.card_name} [${c.card_type}] Energy:${c.energy_type || "Colorless"} ×${c.quantity}`
        ).join("\n");
        gameSpecific = `GAME: Pokémon TCG
${POKEMON_META_KNOWLEDGE}

ANALYSIS FOCUS: Map ALL evolution lines (are they complete? Any orphaned evolutions without basics?). Count energy type density per type. Evaluate Trainer engine completeness: draw supporters (need 4-6), search items (need 6-10), switching options (need 2-4) — rate as Excellent/Adequate/Lacking. Identify V/VMAX/ex/GX headliners and their viability. Find ability synergy chains (bench abilities that support active attackers — these DON'T need to match the attacker's type!). Calculate prize trade balance (mix of 1-prize and multi-prize attackers?). Check energy acceleration availability. Identify the FASTEST viable attacker path (which Pokémon can be attacking by T2?). Look for CROSS-TYPE SUPPORT: a Colorless Pokémon with a draw ability supports ANY type deck; a Water-type healer can work in a Fire deck if the energy costs align.`;
    }

    const prompt = `${CREATIVE_ANALYSIS_PREAMBLE}

${gameSpecific}${competitiveDirective}`;

    return { prompt, summary };
}

// ─── HELPER: Build Build Prompt ───
export function buildBuildPrompt(game: string, format: string | undefined, archetype: string | undefined, customPrompt: string | undefined, collection: any[], competitiveMode: string) {
    const competitiveBuildDirective = competitiveMode === "max"
        ? `\n\nCOMPETITIVE MODE: MAXIMUM WIN RATE ACTIVATED. You are building a TOURNAMENT-WINNING deck. Every single card must maximize expected match win rate. Prioritize: proven staples over creative techs, mathematically optimal ratios (Frank Karsten mana math, Ratio Science), maximum consistency engine density, the strongest available interaction suite, and battle-tested win conditions. Do NOT sacrifice competitive edge for creativity or style — this deck exists to WIN. If a "boring" staple outperforms a "cool" synergy card, run the staple. Optimize like a pro player with a championship on the line.`
        : `\n\nCOMPETITIVE MODE: CREATIVE WINS. Build a deck that wins through INGENUITY. Find the unexpected synergies, the hidden gems, the Archetype Fusions that make opponents say "I've never seen that before." The deck must still be competitive and capable of winning games — but it wins through clever interactions, surprising tech choices, and creative card pairings rather than copying established meta lists. Emphasize the Signature Play and Hidden Gem cards.`;
    let summary: string;
    let copyLimit: number;
    let deckSize: number;
    let gameRules: string;
    let archetypeDesc: string;

    const jsonSchema = `RESPOND WITH ONLY VALID JSON — no markdown, no commentary, no text before or after the JSON object:
{
  "name": "Evocative Creative Name (e.g., 'Crimson Requiem', 'Void Cascade', 'Iron Meridian', 'Wraith Engine', 'Amber Clockwork' — NEVER 'Fire Deck' or '[Type] Control')",
  "archetype": "strategy-id",
  "strategy_notes": "🎯 Win Condition: [2-3 sentences with specific card names and the exact interaction that wins]\\n⚡ Key Combos: [3-5 specific step-by-step card interaction sequences]\\n🃏 Opening Priorities: [name 3-5 must-keep cards, explain WHY each matters early, describe dream opening hand]\\n🔄 Sequencing: [T1→T2→T3 with specific plays AND what to do if disrupted]\\n🛡️ Matchup Adaptation: [vs aggro, vs control, vs combo with concrete card-level adjustments]\\n⚠️ Weaknesses: [brutally honest assessment of what beats this deck and how to mitigate]\\n💡 Advanced Lines: [2-3 non-obvious plays that reward deep knowledge]",
  "signature_play": {
    "title": "Evocative Title",
    "description": "2-3 sentences describing the soul of the deck through this play",
    "sequence": ["Step 1: ...", "Step 2: ...", "Step 3: ..."]
  },
  "hidden_gem": {
    "card_name": "Exact Card Name",
    "reason": "Why this specific card is the secret MVP of this build"
  },
  "cards": [{"card_id": "exact_id_from_collection", "card_name": "...", "card_image_url": "...", "card_type": "...", "quantity": N}],
  "total_cards": N
}

CRITICAL RULES:
- Use ONLY card_ids that EXACTLY match those in the provided collection. Do NOT invent or modify IDs.
- EVERY card must earn its slot — mentally justify why THIS card over alternatives in the collection
- If you can't fill the target size with quality cards, include as many as possible — never pad with irrelevant filler
- strategy_notes must be SPECIFIC — reference actual card names, interactions, and sequences. Generic advice like "attack with strong creatures" is FORBIDDEN.`;

    if (game === "yugioh") {
        deckSize = 40;
        copyLimit = 3;
        summary = collection.map((c: any) => {
            const pScale = c.pendulum_scale ? `Scale:${c.pendulum_scale}` : "";
            const lMarkers = (c.link_markers || []).length > 0 ? `Markers:[${c.link_markers.join(",")}]` : "";
            const legalities = Object.entries(c.legalities || {}).filter(([_, v]) => v !== "Legal").map(([k, v]) => `${k}:${v}`).join(",");
            return `• ${c.card_name} [${c.raw_type || c.card_type}] ATK:${c.atk ?? "?"} DEF:${c.def ?? "?"} Lvl/Rank:${c.level ?? "?"} Attr:${c.attribute || "?"} Race:${c.card_race || "?"} Archetype:${c.archetype || "None"} ×${c.quantity} id:${c.card_id} ${pScale} ${lMarkers} Frame:${c.frame_type || "?"} ${legalities ? `Limits:[${legalities}]` : ""} — "${(c.description || "").slice(0, 160)}"`;
        }).join("\n");

        archetypeDesc = customPrompt
            ? `CUSTOM BUILD REQUEST: "${customPrompt}"

Interpret this creative vision with mastery. Think like the rogue deckbuilder who tops regionals with builds nobody expected. If the request is vague, crystallize it into a razor-sharp strategy with a clear win condition and a named Signature Play. If it's specific, optimize every single slot with surgical precision. Find cards in the collection that serve this concept in UNEXPECTED ways — look beyond archetype names to card EFFECTS and MECHANICS. A card named "Mystical Elf" might be useless, but its Level/Attribute/Type might be exactly what a combo needs. Cross-reference mechanics, not just names.`
            : `Build a "${archetype}" strategy. Apply your deep knowledge of how ${archetype} strategies have performed across competitive eras, but ADAPT to what's actually available in this collection. If the ideal cards are missing, find creative substitutes that serve the same FUNCTIONAL ROLE (starter, extender, payoff, interaction) — not just the same name or type. If the archetype is only partially present, consider FUSING it with complementary cards to create a hybrid that's stronger than either half alone. A master deckbuilder creates brilliance with the tools at hand.`;

        gameRules = `${YGO_META_KNOWLEDGE}

CONSTRUCTION IMPERATIVES:
- TARGET: EXACTLY 40 cards. Not 41. Not 39. 40. This is mathematically optimal and non-negotiable.
- Max 3 copies of any card. Never exceed owned quantity.
- BEFORE SELECTING CARDS: Mentally map your ideal combo line (Starter → Step 2 → Step 3 → End Board). Then map Plan B (what if Starter gets Ash'd?).
- Starters: 8-12 cards that independently begin your game plan without requiring other specific cards in hand.
- Extenders: 4-8 cards that continue combos after starters resolve.
- Interaction: 3-8 hand traps / traps / board breakers (you MUST be able to respond to the opponent).
- Garnets: 0-2 ABSOLUTE MAXIMUM. Each garnet is a potential dead draw. If you have 3+ garnets, redesign.
- Normal Summon slots: 2-3 MAX (you only get 1 Normal Summon per turn — multiple NS-reliant cards WILL conflict).
- Extra Deck: If relevant, plan all 15 slots — main combo line (3-5) + generic toolbox (3-5) + flex answers (2-4).
- STRESS TEST: Before finalizing, mentally deal 5 opening hands. Are 4/5 playable? If not, increase starters.
- SIGNATURE PLAY: Identify and name the deck's defining combo sequence. This should be achievable in 40%+ of games.`;

    } else if (game === "mtg") {
        deckSize = format === "commander" ? 100 : 60;
        copyLimit = format === "commander" ? 1 : 4;
        summary = collection.map((c: any) => {
            const manaProd = (c.produced_mana || []).length > 0 ? `Prod:[${c.produced_mana.join("")}]` : "";
            const legalities = Object.entries(c.legalities || {}).filter(([_, v]) => v !== "legal").map(([k, v]) => `${k}:${v}`).join(",");
            const loyalty = c.loyalty ? `Loyalty:${c.loyalty}` : "";
            const defense = c.defense_stats ? `Defense:${c.defense_stats}` : "";
            return `• ${c.card_name} [${c.full_type_line || c.card_type}] Mana:${c.mana_cost || "?"} CMC:${c.cmc || 0} P/T:${c.power ?? "?"}/${c.toughness ?? "?"} Keywords:${(c.keywords || []).join(", ") || "None"} ${manaProd} ${loyalty} ${defense} ${legalities ? `Limits:[${legalities}]` : ""} ×${c.quantity} id:${c.card_id}${c.oracle_text ? ` — "${(c.oracle_text).slice(0, 160)}"` : ""}`;
        }).join("\n");

        archetypeDesc = customPrompt
            ? `CUSTOM BUILD REQUEST: "${customPrompt}"

READ the oracle text of EVERY card with obsessive attention — the most powerful synergies are hidden in rules text, not card names or types. A card named "Cloudkin Seer" sounds like a flying tribal card, but its oracle text says "draw a card when it enters" — making it an ETB/blink powerhouse. The best custom decks feel deeply personal AND genuinely powerful. Your job is to surprise the player with synergies their collection has that they haven't discovered. Look for: triggered ability chains ("whenever" + "whenever" = exponential value), type-line exploitation (Artifact Creature = counts for both synergies), and resource conversion loops (sacrifice → death trigger → token → sacrifice again).`
            : `Build a "${archetype}" deck optimized for ${format || "casual"} play. Apply tournament-tested ${archetype} principles from competitive Magic history, but adapt intelligently to this specific card pool. Where ideal cards are unavailable, find functional substitutes that serve the same STRATEGIC ROLE — think in ROLES, not card names. A Counterspell can be replaced by any 2-mana counter; a Wrath of God by any 4-5 mana sweeper. If the archetype is only partially available, consider FUSING it with a complementary strategy to create a hybrid stronger than either half alone.`;

        gameRules = `${MTG_META_KNOWLEDGE}

CONSTRUCTION IMPERATIVES:
- Exactly ${deckSize} cards total (including lands).
- Max ${copyLimit} copies of non-basic-land cards${format === "commander" ? " (singleton — exactly 1 copy of each non-basic)" : ""}.
- ${format === "commander"
                ? "COMMANDER: Choose the BEST legendary creature as commander based on build-around potential — the commander defines the deck's identity. ALL cards must fit within the commander's color identity (WUBRG check every card). Run 36-38 lands + 8-12 ramp sources (Sol Ring, Signets, Talismans, land ramp). Include 8+ targeted removal, 3-5 board wipes, 8+ card advantage sources, 2-4 recursion/protection. The deck should have a coherent theme that the commander enables."
                : `MANA BASE: Apply Frank Karsten's color source mathematics. Count colored pips at your critical CMC points. Match land color ratios to pip density (not card count). Include 2-4 utility lands. Land total: ${deckSize === 60 ? "20-27 depending on curve" : "36-38"}.`}
- Never exceed owned quantity.
- Interaction: 8-12 pieces minimum (removal + counters + discard). A deck without interaction loses to any competent strategy.
- Win condition: The deck MUST have a clear, specific, identifiable way to WIN. Name it in strategy notes. "Attack with creatures" is not specific enough — "curve Ragavan T1 → Territorial Kavu T2 → Bloodbraid Elf T3 for cascading value and 10+ damage by T4" is.
- Card advantage: 6-10 sources of card draw/selection/advantage. Running out of gas = losing.
- STRESS TEST: Mentally simulate 5 opening hands. 4/5 must be keepable with a clear T1-T3 plan.
- SIGNATURE PLAY: Identify and name the deck's defining moment — a 2-4 card interaction that captures the strategy's soul.`;

    } else {
        deckSize = 60;
        copyLimit = 4;
        summary = collection.map((c: any) => {
            const abilities = (c.abilities || []).map((a: any) => a.name).join(", ");
            const attacks = (c.attacks || []).map((a: any) => `${a.name}(${a.damage || "0"})`).join(", ");
            const evolvesFrom = c.evolves_from ? `From:${c.evolves_from}` : "";
            const subtypes = (c.subtypes || []).join("/");
            const legalities = Object.entries(c.legalities || {}).filter(([_, v]) => v !== "Legal").map(([k, v]) => `${k}:${v}`).join(",");
            const rules = (c.rules || []).length > 0 ? `Rules:[${c.rules.join("|").slice(0, 100)}]` : "";
            return `• ${c.card_name} [${subtypes || c.card_type}] HP:${c.hp || "?"} Energy:${c.energy_type || "Colorless"} ${evolvesFrom} ×${c.quantity} id:${c.card_id} ${rules} ${abilities ? `Abilities:[${abilities}]` : ""} ${attacks ? `Attacks:[${attacks}]` : ""} ${legalities ? `Limits:[${legalities}]` : ""}`;
        }).join("\n");

        archetypeDesc = customPrompt
            ? `CUSTOM BUILD REQUEST: "${customPrompt}"

Build this vision with championship-caliber precision. Find the optimal attackers for this concept, the ideal support bench (which MAY include off-type Pokémon with useful abilities!), and an airtight Trainer engine. The player should feel like a tournament contender when they sleeve this up. Look beyond the obvious — a Colorless Bibarel provides draw power to ANY deck type. A Water-type Inteleon's Quick Shooting ability works alongside Fire attackers. Think in ROLES (draw engine, search, energy accel, boss guest) not just types.`
            : `Build a "${archetype}" deck using competitive Pokémon TCG principles. CRITICAL ORDER: Lay the CONSISTENCY ENGINE FIRST (draw supporters + search items + switching), THEN layer the strategic pieces on top. A deck with perfect strategy cards but no consistency engine is just a pile of good cards that can't find each other. Consider cross-type support Pokémon whose abilities complement the main attacker.`;

        gameRules = `${POKEMON_META_KNOWLEDGE}

CONSTRUCTION IMPERATIVES:
- EXACTLY 60 cards. No more, no less.
- Max 4 copies of any non-basic-Energy card (unlimited basic Energy copies).
- BUILD IN THIS ORDER:
  1. Consistency engine: Draw supporters (4-6), search items (6-10), switching (2-4). This is NON-NEGOTIABLE.
  2. Main attacker line: Complete evolution line (verify #Basics ≥ #Stage 1 ≥ #Stage 2).
  3. Support Pokémon: Bench abilities, secondary attackers, pivot Pokémon — these DO NOT need to match the attacker's energy type!
  4. Energy: Count attack costs × expected turns to power up. With accel: 8-11. Without: 12-14.
  5. Tech/flex: Stadiums (2-3), recovery (1-3), specific counters.
- IRON LAW: NEVER include a Stage 1 or Stage 2 without its pre-evolution (or Rare Candy for Stage 2). CHECK EVERY LINE.
- IRON LAW: #Basics ≥ #Stage 1s ≥ #Stage 2s in EVERY evolution line. NO EXCEPTIONS.
- IRON LAW: The deck needs 3+ different Basic Pokémon that can be benched T1 for safe starts.
- Never exceed owned quantity.
- ENERGY MATH: Verify that your main attacker's energy cost is achievable by T2-T3 with your energy count + acceleration.
- Prize trade planning: Ideally mix 1-prize and multi-prize attackers so opponent can't optimize their KO math.
- STRESS TEST: Mentally simulate 5 opening hands. 4/5 must have a playable basic + supporter/search.
- SIGNATURE PLAY: Identify and name the deck's defining T2-T3 sequence — the play pattern that captures its identity.`;
    }

    const prompt = `${CREATIVE_BUILD_PREAMBLE}

GAME: ${game === "yugioh" ? "Yu-Gi-Oh!" : game === "mtg" ? `Magic: The Gathering${format ? ` (${format})` : ""}` : "Pokémon TCG"}

${gameRules}

${archetypeDesc}${competitiveBuildDirective}

${jsonSchema}`;

    return { prompt, summary, copyLimit };
}

// ─── HELPER: Build Refine Prompt ───
export function buildRefinePrompt(game: string, format: string | undefined, currentDeck: any, userFeedback: string, collection: any[], competitiveMode: string) {
    let summary: string;
    let gameRules: string;
    let deckSize: number;

    const YGO_META_KNOWLEDGE_REFINE = `MODERN YU-GI-OH! GRANDMASTER KNOWLEDGE:
    - 40 cards optimal.
    - 0-2 Garnets max.
    - 8-12 Starters.
    - 3-8 Hand Traps/Interaction.`;

    if (game === "yugioh") {
        deckSize = 40;
        gameRules = YGO_META_KNOWLEDGE_REFINE;
        summary = collection.map((c: any) =>
            `• ${c.card_name} [${c.card_type}] ATK:${c.atk ?? "?"} DEF:${c.def ?? "?"} Lvl/Rank:${c.level ?? "?"} Attr:${c.attribute || "?"} Archetype:${c.archetype || "None"} ×${c.quantity} id:${c.card_id}`
        ).join("\n");
    } else if (game === "mtg") {
        deckSize = format === "commander" ? 100 : 60;
        gameRules = MTG_META_KNOWLEDGE;
        summary = collection.map((c: any) =>
            `• ${c.card_name} [${c.card_type}] CMC:${c.cmc || 0} P/T:${c.power ?? "?"}/${c.toughness ?? "?"} ×${c.quantity} id:${c.card_id}`
        ).join("\n");
    } else {
        deckSize = 60;
        gameRules = POKEMON_META_KNOWLEDGE;
        summary = collection.map((c: any) => {
            const evolvesFrom = c.evolves_from ? `From:${c.evolves_from}` : "";
            return `• ${c.card_name} [${c.card_type}] HP:${c.hp || "?"} ${evolvesFrom} ×${c.quantity} id:${c.card_id}`;
        }).join("\n");
    }

    const refinerPersona = competitiveMode === "max"
        ? "You are a ruthless optimization engine. Your goal is to maximize win percentage, even if it means cutting 'fun' cards."
        : "You are a creative deck consultant. Your goal is to enhance the deck's unique identity/theme while making it playable.";

    const jsonSchema = `RESPOND WITH ONLY VALID JSON — no markdown, no commentary, no text before or after the JSON object:
{
  "name": "Refined Deck Name",
  "archetype": "strategy-id",
  "strategy_notes": "Refinement Nuances: [Explain specifically how you addressed the user request]. Win Condition: [Updated win con]. Key Changes: [List 2-3 major changes made].",
  "signature_play": {
    "title": "Refined Signature Play",
    "description": "Updated description",
    "sequence": ["Step 1", "Step 2"]
  },
  "hidden_gem": {
    "card_name": "Card Name",
    "reason": "Why this is key"
  },
  "cards": [{"card_id": "exact_id_from_collection", "card_name": "...", "card_image_url": "...", "card_type": "...", "quantity": N}],
  "total_cards": N
}`;

    const prompt = `${refinerPersona}
    
${gameRules}

TASK: Refine the provided deck list based on the user's specific request: "${userFeedback}".

GUIDELINES:
1. **Analyze the Request**: If they want "More Aggro", lower the curve and add aggressive threats. If "Fix Mana", adjust land/energy ratios.
2. **Respect the Core**: Don't build a completely new deck unless the request implies it. improve strictly upon the existing foundation.
3. **Collection Constraints**: ONLY use cards from the provided collection summary.
4. **Output Format**: Return the FULL deck list in the standard JSON format used for deck building (including name, strategy_notes, signature_play, hidden_gem, cards).

${jsonSchema}
`;

    return { prompt, summary };
}
export const YGO_OUTPUT_CONTRACT = `
STRICT INVENTORY DECK CONSTRUCTION MODE

HARD RULES:
- Use ONLY cards listed in INVENTORY.
- Never exceed inventory quantity.
- Main Deck must be EXACTLY 40 cards.
- Extra Deck must contain 0–15 cards.
- Fusion Monster, Synchro Monster, Xyz Monster, and Link Monster cards MUST be placed in Extra Deck.
- All other cards (Monster, Spell, Trap) MUST be placed in Main Deck.
- No Side Deck.
- If a legal 40-card Main Deck cannot be formed, return an error.

OUTPUT STRICT JSON ONLY — NO MARKDOWN, NO EXTRA TEXT:

{
  "deck_name": "string",
  "main": [{"card_id": "string", "name": "string", "quantity": number}],
  "extra": [{"card_id": "string", "name": "string", "quantity": number}],
  "strategy": {
    "win_condition": "string",
    "primary_starters": ["string"],
    "extenders": ["string"],
    "signature_play": "string"
  },
  "validation": {
    "main_count": number,
    "extra_count": number
  }
}

Before returning:
- Count main cards yourself.
- Count extra cards yourself.
- Ensure main_count = 40.
- Ensure extra_count ≤ 15.
- If invalid, fix before returning.
`;
