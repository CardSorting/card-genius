import { YGO_META_KNOWLEDGE } from "../prompts/yugioh.ts";
import { MTG_MAX_WIN_PROFILES, MTG_CREATIVE_WIN_PROFILES } from "../prompts/mtg.ts";
import { CREATIVE_ANALYSIS_PREAMBLE, CREATIVE_BUILD_PREAMBLE, LARGE_COLLECTION_RESILIENCE } from "../prompts/doctrines.ts";

// ─── HELPER: Semantic Compression (Phase 4: Adaptive Distillation) ───
function formatCollectionTiered(game: string, collection: any[], archetype?: string, customPrompt?: string) {
    const signalTerms = [
        ...(archetype ? archetype.toLowerCase().split(/\s+/) : []),
        ...(customPrompt ? customPrompt.toLowerCase().split(/\s+/) : []),
    ].filter(t => t.length > 3);

    const isKeyStaple = (c: any) => {
        const name = c.card_name.toLowerCase();
        const staples = [
            // MTG
            "sol ring", "counterspell", "swords to plowshares", "lightning bolt", "brainstorm", "dark ritual", "path to exile", "thoughtseize", "fatal push",
            // YGO
            "ash blossom & joyous spring", "maxx \"c\"", "nibiru, the primal being", "infinite impermanence", "effect veiler", "called by the grave", "ghost belle & haunted mansion", "harpie's feather duster", "pot of prosperity", "pot of extravagance", "triple tactics talent"
        ];
        return staples.includes(name);
    };

    const isHighSignal = (c: any) => {
        if (isKeyStaple(c)) return true;
        const text = `${c.card_name} ${c.oracle_text || c.description || ""} ${c.full_type_line || c.card_type || ""} ${c.archetype || ""}`.toLowerCase();
        const matchesSignal = signalTerms.some(term => text.includes(term));
        const isRare = ["rare", "mythic", "ultra rare", "secret rare"].includes((c.rarity || "").toLowerCase());
        const strongKeywords = ["combo", "draw", "search", "tutor", "win", "infinite", "commander", "reanimate", "storm"];
        const hasStrongKeyword = strongKeywords.some(kw => text.includes(kw));

        // Phase 4: Archetype Masking - if a massive collection and specific archetype requested, dampen keywords that don't match
        const isMassive = collection.length > 2500;
        if (isMassive && archetype && !matchesSignal && !isKeyStaple(c)) {
            return false; // Mask out non-staple/non-match cards in massive pools
        }

        return matchesSignal || isRare || hasStrongKeyword || c.quantity > 3;
    };

    const getCurveDensity = (cards: any[]) => {
        const counts: Record<number, number> = {};
        cards.forEach(c => {
            const val = Math.floor(c.cmc || c.level || 0);
            counts[val] = (counts[val] || 0) + 1;
        });
        return Object.entries(counts).map(([val, count]) => `${val}: ${"█".repeat(Math.min(count, 10))}${count > 10 ? "+" : ""}`).join(" | ");
    };

    // Phase 4: Adaptive Distillation Logic
    const fullTier1 = collection.filter(isHighSignal);
    const tier1Limit = 50;
    const tier1 = fullTier1.slice(0, tier1Limit);
    const overflow = fullTier1.slice(tier1Limit);

    // For extreme collections (>5000), we skip the "remaining" samples to save tokens
    const isExtreme = collection.length > 5000;

    if (game === "yugioh") {
        const remaining = collection.filter(c => !tier1.includes(c));

        const getArchetypeSynthesis = (cards: any[]) => {
            const archs: Record<string, number> = {};
            cards.forEach(c => { if (c.archetype) archs[c.archetype] = (archs[c.archetype] || 0) + 1; });
            return Object.entries(archs).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k} (${v})`).join(", ");
        };

        const getFunctionalClusteringYgo = (cards: any[]) => {
            const roles: Record<string, number> = { "Hand Traps": 0, "Starters/Searchers": 0, "Interaction/Removal": 0, "Board Breakers": 0 };
            cards.forEach(c => {
                const desc = (c.description || "").toLowerCase();
                if (desc.includes("during either player's turn") && desc.includes("from your hand")) roles["Hand Traps"]++;
                else if (desc.includes("add 1") && desc.includes("from your deck")) roles["Starters/Searchers"]++;
                else if (desc.includes("destroy") || desc.includes("banish") || desc.includes("negate")) roles["Interaction/Removal"]++;
                else if (desc.includes("tribute all") || desc.includes("uneffected by other")) roles["Board Breakers"]++;
            });
            return Object.entries(roles).filter(([_, v]) => v > 0).map(([k, v]) => `${k}: ${v}`).join(" | ");
        };

        const getExtraDeckPotential = (cards: any[]) => {
            const xTypes: Record<string, number> = { Fusion: 0, Synchro: 0, Xyz: 0, Link: 0 };
            cards.forEach(c => {
                const type = (c.card_type || "").toLowerCase();
                if (type.includes("fusion")) xTypes.Fusion++;
                else if (type.includes("synchro")) xTypes.Synchro++;
                else if (type.includes("xyz")) xTypes.Xyz++;
                else if (type.includes("link")) xTypes.Link++;
            });
            return Object.entries(xTypes).filter(([_, v]) => v > 0).map(([k, v]) => `${k}: ${v}`).join(" | ");
        };

        const formatYgo = (c: any) => `- ${c.card_name} [${c.raw_type || c.card_type}] ATK:${c.atk ?? "?"} DEF:${c.def ?? "?"} Lvl/Rank:${c.level ?? "?"} Archetype:${c.archetype || "None"} x${c.quantity} id:${c.card_id}`;

        let outputStr = `### TIER 1: CRITICAL ENGINE PIECES (Capped at ${tier1Limit})\n${tier1.map(formatYgo).join("\n") || "None"}\n`;
        if (overflow.length > 0) outputStr += `\n*Overflow Tier 1 (${overflow.length} cards) demoted to summary synthesis to prevent context saturation.*\n`;

        outputStr += `\n### ARCHETYPE DENSITY SUMMARY\n${getArchetypeSynthesis(collection) || "None detected"}\n`;
        outputStr += `\n### FUNCTIONAL SUPPORT BUCKETS\n${getFunctionalClusteringYgo(remaining)}\n`;
        outputStr += `\n### EXTRA DECK POTENTIAL\n${getExtraDeckPotential(collection)}\n`;
        outputStr += `\n### COLLECTION CURVE HISTOGRAM (Lvl/Rank)\n${getCurveDensity(collection)}\n`;

        const bulkSamples = isExtreme ? "" : ` | Samples: ${remaining.slice(0, 5).map(c => c.card_name).join(", ")}`;
        outputStr += `\n### TIER 3: BULK TRUNCATION\n(Total other cards: ${remaining.length}${bulkSamples}...)`;

        return outputStr;
    } else {
        // MTG Tiered Logic (Phase 4 Adaptive)
        const lands = collection.filter(c => (c.full_type_line || c.card_type || "").includes("Land"));
        const spells = collection.filter(c => !tier1.includes(c) && !lands.includes(c));

        const getManaSynthesis = (landsCount: any[]) => {
            const types = { fetch: 0, shock: 0, dual: 0, utility: 0, basic: 0 };
            const prod: Record<string, number> = {};
            landsCount.forEach(l => {
                const text = (l.oracle_text || "").toLowerCase();
                if (text.includes("pay 1 life") && text.includes("search your library")) types.fetch++;
                else if (text.includes("pay 2 life") && text.includes("enters the battlefield tapped")) types.shock++;
                else if (l.rarity === "rare" && l.full_type_line?.includes(" — ")) types.dual++;
                else if (l.full_type_line?.includes("Basic")) types.basic++;
                else types.utility++;

                (l.produced_mana || []).forEach((m: string) => prod[m] = (prod[m] || 0) + 1);
            });
            return `Lands: ${landsCount.length} [Basic:${types.basic}, Fetch:${types.fetch}, Shock:${types.shock}, Tech:${types.utility}] | Prod: [${Object.entries(prod).map(([k, v]) => `${k}:${v}`).join(",")}]`;
        };

        const getFunctionalClustering = (cards: any[]) => {
            const roles: Record<string, number> = { "Removal/Interaction": 0, "Mana Ramp": 0, "Card Draw": 0, "Other": 0 };
            cards.forEach(c => {
                const text = (c.oracle_text || "").toLowerCase();
                if (text.includes("destroy") || text.includes("exile") || text.includes("counter target")) roles["Removal/Interaction"]++;
                else if (text.includes("add ") || text.includes("search your library for a land")) roles["Mana Ramp"]++;
                else if (text.includes("draw ") || text.includes("scry")) roles["Card Draw"]++;
                else roles["Other"]++;
            });
            return Object.entries(roles).filter(([_, v]) => v > 0).map(([k, v]) => `${k}: ${v} cards`).join(" | ");
        };

        const formatMtg = (c: any) => `• ${c.card_name} [${c.full_type_line || c.card_type}] CMC:${c.cmc} ×${c.quantity} id:${c.card_id}${c.oracle_text ? ` — "${c.oracle_text.slice(0, 80)}"` : ""}`;

        let outputStr = `### TIER 1: STRATEGIC SIGNAL (Capped at ${tier1Limit})\n${tier1.map(formatMtg).join("\n") || "None"}\n`;
        if (overflow.length > 0) outputStr += `\n*Note: ${overflow.length} high-signal cards were truncated to prevent API overwhelm.*\n`;

        outputStr += `\n### MANA BASE SYNTHESIS\n${getManaSynthesis(lands)}\n`;
        outputStr += `\n### FUNCTIONAL SUPPORT BUCKETS\n${getFunctionalClustering(spells)}\n`;
        outputStr += `\n### COLLECTION CURVE HISTOGRAM\n${getCurveDensity(collection)}\n`;

        const bulkCount = spells.filter(c => !isHighSignal(c)).length;
        const bulkSamples = isExtreme ? "" : ` | Samples: ${spells.slice(0, 5).map(c => c.card_name).join(", ")}`;
        outputStr += `\n### TIER 3: BULK TRUNCATION\n(Total other cards: ${bulkCount}${bulkSamples}...)`;

        return outputStr;
    }
}

// ─── HELPER: Build Analyze Prompt ───
export function buildAnalyzePrompt(game: string, format: string | undefined, collection: any[], competitiveMode: string, isBeginner?: boolean) {
    const competitiveDirective = competitiveMode === "max"
        ? `\n\nCOMPETITIVE MODE: MAXIMUM WIN RATE. Prioritize PROVEN tournament strategies, optimal ratios, meta staples, and mathematically correct builds. Creativity is secondary to raw competitive power. Every suggestion should be the STRONGEST possible deck from this collection, optimized for win percentage above all else. Favor established archetypes over rogue builds. Prioritize consistency and power ceiling over fun or uniqueness. Think like a pro player preparing for a championship — every card slot must maximize expected match win rate.`
        : `\n\nCOMPETITIVE MODE: CREATIVE WINS. Build decks that win through UNEXPECTED synergies and clever card interactions. Find hidden gems and rogue strategies that catch opponents off-guard. Balance competitive viability with creative deckbuilding — the goal is to win games in ways nobody sees coming. Emphasize Signature Plays, Hidden Gems, and Archetype Fusions that make these decks uniquely yours while still being tournament-viable.`;

    const beginnerDirective = isBeginner
        ? `\n\nBEGINNER FRIENDLY & WINNABILITY FOCUS: Prioritize strategies with a high "Floor" (effective even when played sub-optimally). Look for decks with a high percentage of cards available in the collection (90%+). Focus on proactive strategies (Aggro, Midrange) that dictate the pace of the game. Ensure the win condition is clear and achieved through consistent, strong plays rather than complex combos. The strategy must be COMPETITIVE and capable of winning in the current meta. Explain the strategy simply as if to a new player.`
        : "";

    let summary: string;
    let gameSpecific: string;

    if (game === "yugioh") {
        summary = formatCollectionTiered("yugioh", collection);
        gameSpecific = `GAME: Yu-Gi-Oh!
${YGO_META_KNOWLEDGE}

ANALYSIS FOCUS: Perform archetype fingerprinting on every card. Identify named archetype clusters (cards that reference each other by name), attribute/type tribal density, Extra Deck synergy lines (which Synchro/Xyz/Link/Fusion targets can be summoned from available materials?), satellite engine compatibility, hand trap suite quality, starter count and combo ceiling, choke point vulnerability, and any anti-meta or stun potential. Pay special attention to BRIDGE CARDS that connect two otherwise separate clusters. When clusters are incomplete, evaluate ARCHETYPE FUSION potential — can two partial archetypes merge into something greater than either alone?`;
    } else {
        // Default to MTG
        const mtgKnowledge = competitiveMode === "max" ? MTG_MAX_WIN_PROFILES : MTG_CREATIVE_WIN_PROFILES;
        summary = formatCollectionTiered("mtg", collection);
        gameSpecific = `GAME: Magic: The Gathering (Modern Format)
${mtgKnowledge}

ANALYSIS FOCUS: READ ORACLE TEXT of EVERY card with extreme care — hidden synergies live in rules text that superficial analysis misses. Look for "whenever" triggers that chain, "instead" replacements that break symmetry, and activated abilities that don't tap. Analyze color pair/wedge/shard density, tribal critical mass (12+ of a creature type?), keyword concentration (flying, deathtouch, flash — enough for a theme?), combo piece identification, removal suite quality and coverage, mana curve shape, land/fixing availability, ETB/death trigger density for blink/aristocrats potential. When you find incomplete archetypes, evaluate FUSION potential — can partial Enchantress + partial Voltron merge into "Constellation Blade"? Can partial Aristocrats + partial Tokens create a complete sacrifice engine?`;
    }

    const prompt = `${CREATIVE_ANALYSIS_PREAMBLE}

${gameSpecific}${competitiveDirective}${beginnerDirective}

${LARGE_COLLECTION_RESILIENCE}`;

    return { prompt, summary };
}

// ─── HELPER: Build Build Prompt ───
export function buildBuildPrompt(game: string, format: string | undefined, archetype: string | undefined, customPrompt: string | undefined, collection: any[], competitiveMode: string, isBeginner?: boolean) {
    const competitiveBuildDirective = competitiveMode === "max"
        ? `\n\nCOMPETITIVE MODE: MAXIMUM WIN RATE ACTIVATED. You are building a TOURNAMENT-WINNING deck. Every single card must maximize expected match win rate. Prioritize: proven staples over creative techs, mathematically optimal ratios (Frank Karsten mana math, Ratio Science), maximum consistency engine density, the strongest available interaction suite, and battle-tested win conditions. Do NOT sacrifice competitive edge for creativity or style — this deck exists to WIN. If a "boring" staple outperforms a "cool" synergy card, run the staple. Optimize like a pro player with a championship on the line.`
        : `\n\nCOMPETITIVE MODE: CREATIVE WINS. Build a deck that win through INGENUITY. Find the unexpected synergies, the hidden gems, the Archetype Fusions that make opponents say "I've never seen that before." The deck must still be competitive and capable of winning games — but it wins through clever interactions, surprising tech choices, and creative card pairings rather than copying established meta lists. Emphasize the Signature Play and Hidden Gem cards.`;

    const beginnerBuildDirective = isBeginner
        ? `\n\nBEGINNER FRIENDLY & WINNABILITY FOCUS: Construct a ROBUST deck that is forgiving to mistakes. Prioritize consistency over high-ceiling variance. Use maximum copies of your best cards to ensure they are drawn often. The mana curve should be optimized to ensure a play on every early turn. In strategy_notes, provide a "Cheat Sheet" style guide on the most important sequences and what to prioritize.`
        : "";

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
        summary = formatCollectionTiered("yugioh", collection, archetype, customPrompt);

        archetypeDesc = customPrompt
            ? `CUSTOM BUILD REQUEST: "${customPrompt}"`
            : `Build a "${archetype}" strategy.`;

        const beginnerRules = isBeginner ? "\n\nBEGINNER CONSTRAINTS: Prioritize simple summon chains. Avoid 'Garnets' (cards that are bad to draw) at all costs. Favor high ATK/DEF values and immediate board impact." : "";
        gameRules = `${YGO_META_KNOWLEDGE}${beginnerRules}

CONSTRUCTION IMPERATIVES:
- TARGET: EXACTLY 40 cards.
- Max 3 copies of any card.
- Mentally map your ideal combo line.`;

    } else {
        // Default to MTG
        const mtgKnowledge = competitiveMode === "max" ? MTG_MAX_WIN_PROFILES : MTG_CREATIVE_WIN_PROFILES;
        deckSize = 60;
        copyLimit = 4;
        summary = formatCollectionTiered("mtg", collection, archetype, customPrompt);

        archetypeDesc = customPrompt
            ? `CUSTOM BUILD REQUEST: "${customPrompt}"`
            : `Build a "${archetype}" deck optimized for Modern format competitive play.`;

        const beginnerRules = isBeginner ? "\n\nBEGINNER CONSTRAINTS: Prioritize 'Bread and Butter' plays. Ensure a high creature count for board presence. Avoid complex stack interactions or upkeep-heavy triggers." : "";
        gameRules = `${mtgKnowledge}${beginnerRules}

CONSTRUCTION IMPERATIVES:
- Exactly 60 cards total.
- Max 4 copies of non-basic-land cards.
- MANA BASE: Apply Frank Karsten's math.`;
    }

    const prompt = `${CREATIVE_BUILD_PREAMBLE}

GAME: ${game === "yugioh" ? "Yu-Gi-Oh!" : "Magic: The Gathering (Modern Format)"}

${gameRules}

${LARGE_COLLECTION_RESILIENCE}

${archetypeDesc}${competitiveBuildDirective}${beginnerBuildDirective}

${jsonSchema}`;

    return { prompt, summary, copyLimit };
}

// ─── HELPER: Build Refine Prompt ───
export function buildRefinePrompt(game: string, format: string | undefined, currentDeck: any, userFeedback: string, collection: any[], competitiveMode: string, isBeginner?: boolean) {
    let summary: string;
    let gameRules: string;
    let deckSize: number;

    const beginnerRefineDirective = isBeginner
        ? `\n\nBEGINNER FRIENDLY FOCUS: Maintain the deck's accessibility and ease of play while applying these refinements. Ensure the win condition remains clear and the mana curve stays robust.`
        : "";

    if (game === "yugioh") {
        deckSize = 40;
        const beginnerRules = isBeginner ? "\n\nBEGINNER CONSTRAINTS: Prioritize simple summon chains. Avoid 'Garnets' (cards that are bad to draw) at all costs. Favor high ATK/DEF values and immediate board impact." : "";
        gameRules = `${YGO_META_KNOWLEDGE}${beginnerRules}`;
        summary = formatCollectionTiered("yugioh", collection, undefined, userFeedback);
    } else {
        // Default to MTG
        const mtgKnowledge = competitiveMode === "max" ? MTG_MAX_WIN_PROFILES : MTG_CREATIVE_WIN_PROFILES;
        const beginnerRules = isBeginner ? "\n\nBEGINNER CONSTRAINTS: Prioritize 'Bread and Butter' plays. Ensure a high creature count for board presence. Avoid complex stack interactions or upkeep-heavy triggers." : "";
        deckSize = 60;
        gameRules = `${mtgKnowledge}${beginnerRules}`;
        summary = formatCollectionTiered("mtg", collection, undefined, userFeedback);
    }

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

    const refinerPersona = competitiveMode === "max"
        ? "You are a ruthless optimization engine."
        : "You are a creative deck consultant.";

    const prompt = `${refinerPersona}
    
${gameRules}

${LARGE_COLLECTION_RESILIENCE}

TASK: Refine the provided deck list based on the user's specific request: "${userFeedback}".${beginnerRefineDirective}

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
