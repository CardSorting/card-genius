import { YGO_META_KNOWLEDGE, YGO_BEGINNER_FRIENDLY_PROFILE } from "../prompts/yugioh.ts";
import { MTG_MAX_WIN_PROFILES, MTG_CREATIVE_WIN_PROFILES, MTG_BEGINNER_FRIENDLY_PROFILE } from "../prompts/mtg.ts";
import { POKEMON_META_KNOWLEDGE, POKEMON_BEGINNER_FRIENDLY_PROFILE } from "../prompts/pokemon.ts";
import { CREATIVE_ANALYSIS_PREAMBLE, CREATIVE_BUILD_PREAMBLE, LARGE_COLLECTION_RESILIENCE, BEGINNER_WINNABILITY_DOCTRINE, ULTIMATE_BEGINNER_RESILIENCE, RETENTION_ENGINE_V2, DOCTRINAL_FLEXIBILITY_V3 } from "../prompts/doctrines.ts";
import { Card, Collection, Deck } from "../types.ts";

// ─── HELPER: Semantic Compression (Phase 4: Adaptive Distillation) ───
function formatCollectionTiered(game: string, collection: Collection, archetype?: string, customPrompt?: string, isBeginner?: boolean) {
    const signalTerms = [
        ...(archetype ? archetype.toLowerCase().split(/\s+/) : []),
        ...(customPrompt ? customPrompt.toLowerCase().split(/\s+/) : []),
    ].filter(t => t.length > 3);

    const isKeyStaple = (c: Card) => {
        const name = c.card_name.toLowerCase();
        const staples = [
            // MTG
            "sol ring", "counterspell", "swords to plowshares", "lightning bolt", "brainstorm", "dark ritual", "path to exile", "thoughtseize", "fatal push",
            // YGO
            "ash blossom & joyous spring", "maxx \"c\"", "nibiru, the primal being", "infinite immanence", "effect veiler", "called by the grave", "ghost belle & haunted mansion", "harpie's feather duster", "pot of prosperity", "pot of extravagance", "triple tactics talent"
        ];
        return staples.includes(name);
    };

    const isHighSignal = (c: Card) => {
        if (isKeyStaple(c)) return true;
        const text = `${c.card_name} ${c.oracle_text || c.description || ""} ${c.full_type_line || c.card_type || ""} ${c.archetype || ""}`.toLowerCase();
        const matchesSignal = signalTerms.some(term => text.includes(term));
        const isRare = ["rare", "mythic", "ultra rare", "secret rare"].includes((String(c.rarity) || "").toLowerCase());
        
        let strongKeywords = ["combo", "draw", "search", "tutor", "win", "infinite", "commander", "reanimate", "storm"];
        if (isBeginner) {
            // RETENTION ENGINE: Boost signal for comebacks and visible growth
            strongKeywords = [...strongKeywords, "haste", "trample", "destroy", "exile", "ward", "special summon", "unaffected", "cannot be destroyed", "lifelink", "vigilance", "counter", "token"];
        }
        
        const hasStrongKeyword = strongKeywords.some(kw => text.includes(kw));

        // Phase 4: Archetype Masking - if a massive collection and specific archetype requested, dampen keywords that don't match
        const isMassive = collection.length > 2500;
        if (isMassive && archetype && !matchesSignal && !isKeyStaple(c)) {
            return false; // Mask out non-staple/non-match cards in massive pools
        }

        return matchesSignal || isRare || hasStrongKeyword || c.quantity > 3;
    };

    const getCurveDensity = (cards: Card[]) => {
        const counts: Record<number, number> = {};
        cards.forEach(c => {
            const val = Math.floor(Number(c.cmc || c.level || 0));
            counts[val] = (counts[val] || 0) + 1;
        });
        return Object.entries(counts).map(([val, count]) => `${val}: ${"█".repeat(Math.min(count, 10))}${count > 10 ? "+" : ""}`).join(" | ");
    };

    // Phase 4: Adaptive Distillation Logic
    const fullTier1 = collection.filter(isHighSignal);
    const tier1Limit = isBeginner ? 120 : 50; 
    const tier1 = fullTier1.slice(0, tier1Limit);
    const overflow = fullTier1.slice(tier1Limit);

    // For extreme collections (>5000), we skip the "remaining" samples to save tokens
    const isExtreme = collection.length > 5000;

    if (game === "yugioh") {
        // ... keep existing yugioh logic
        const remaining = collection.filter(c => !tier1.includes(c));

        const getArchetypeSynthesis = (cards: Card[]) => {
            const archs: Record<string, number> = {};
            cards.forEach(c => { if (c.archetype) archs[String(c.archetype)] = (archs[String(c.archetype)] || 0) + 1; });
            return Object.entries(archs).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k} (${v})`).join(", ");
        };

        const getFunctionalClusteringYgo = (cards: Card[]) => {
            const roles: Record<string, number> = { "Hand Traps": 0, "Starters/Searchers": 0, "Interaction/Removal": 0, "Board Breakers": 0 };
            cards.forEach(c => {
                const desc = (String(c.description) || "").toLowerCase();
                if (desc.includes("during either player's turn") && desc.includes("from your hand")) roles["Hand Traps"]++;
                else if (desc.includes("add 1") && desc.includes("from your deck")) roles["Starters/Searchers"]++;
                else if (desc.includes("destroy") || desc.includes("banish") || desc.includes("negate")) roles["Interaction/Removal"]++;
                else if (desc.includes("tribute all") || desc.includes("uneffected by other")) roles["Board Breakers"]++;
            });
            return Object.entries(roles).filter(([_, v]) => v > 0).map(([k, v]) => `${k}: ${v}`).join(" | ");
        };

        const getExtraDeckPotential = (cards: Card[]) => {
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

        const formatYgo = (c: Card) => `- ${c.card_name} [${c.raw_type || c.card_type}] ATK:${c.atk ?? "?"} DEF:${c.def ?? "?"} Lvl/Rank:${c.level ?? "?"} Archetype:${c.archetype || "None"} x${c.quantity} id:${c.card_id}`;

        let outputStr = `### TIER 1: CRITICAL ENGINE PIECES (Capped at ${tier1Limit})\n${tier1.map(formatYgo).join("\n") || "None"}\n`;
        if (overflow.length > 0) outputStr += `\n*Overflow Tier 1 (${overflow.length} cards) demoted to summary synthesis to prevent context saturation.*\n`;

        outputStr += `\n### ARCHETYPE DENSITY SUMMARY\n${getArchetypeSynthesis(collection) || "None detected"}\n`;
        outputStr += `\n### FUNCTIONAL SUPPORT BUCKETS\n${getFunctionalClusteringYgo(remaining)}\n`;
        outputStr += `\n### EXTRA DECK POTENTIAL\n${getExtraDeckPotential(collection)}\n`;
        outputStr += `\n### COLLECTION CURVE HISTOGRAM (Lvl/Rank)\n${getCurveDensity(collection)}\n`;

        const bulkSamples = isExtreme ? "" : ` | Samples: ${remaining.slice(0, 5).map(c => c.card_name).join(", ")}`;
        outputStr += `\n### TIER 3: BULK TRUNCATION\n(Total other cards: ${remaining.length}${bulkSamples}...)`;

        return outputStr;
    } else if (game === "pokemon") {
        const pokemon = collection.filter(c => (c.card_type || "").toLowerCase().includes("pokémon") || (c.card_type || "").toLowerCase().includes("pokemon"));
        const trainers = collection.filter(c => {
            const t = (c.card_type || "").toLowerCase();
            return t.includes("trainer") || t.includes("supporter") || t.includes("item") || t.includes("stadium") || t.includes("tool");
        });
        const energy = collection.filter(c => (c.card_type || "").toLowerCase().includes("energy"));
        const remaining = collection.filter(c => !tier1.includes(c));

        const getEvolutionLines = (cards: Card[]) => {
            const lines: Record<string, string[]> = {};
            cards.forEach(c => {
                if (c.evolves_from) {
                    const key = String(c.evolves_from);
                    if (!lines[key]) lines[key] = [];
                    lines[key].push(c.card_name);
                }
            });
            return Object.entries(lines).map(([base, evos]) => `${base} → ${evos.join(", ")}`).join(" | ") || "None";
        };

        const getEnergyBreakdown = (cards: Card[]) => {
            const types: Record<string, number> = {};
            cards.forEach(c => {
                const etype = String(c.energy_type || c.card_name || "Unknown");
                types[etype] = (types[etype] || 0) + c.quantity;
            });
            return Object.entries(types).map(([k, v]) => `${k}: ${v}`).join(", ") || "None";
        };

        const formatPkm = (c: Card) => `- ${c.card_name} [${c.card_type}] HP:${c.hp ?? "?"} Energy:${c.energy_type || "?"} x${c.quantity} id:${c.card_id}`;

        let outputStr = `### TIER 1: CRITICAL ENGINE PIECES (Capped at ${tier1Limit})\n${tier1.map(formatPkm).join("\n") || "None"}\n`;
        if (overflow.length > 0) outputStr += `\n*Overflow Tier 1 (${overflow.length} cards) demoted to summary.*\n`;

        outputStr += `\n### POKÉMON BREAKDOWN\nTotal: ${pokemon.length} | Evolution Lines: ${getEvolutionLines(pokemon)}\n`;
        outputStr += `\n### TRAINER BREAKDOWN\nTotal: ${trainers.length}\n`;
        outputStr += `\n### ENERGY BREAKDOWN\n${getEnergyBreakdown(energy)}\n`;

        const bulkSamples = isExtreme ? "" : ` | Samples: ${remaining.slice(0, 5).map(c => c.card_name).join(", ")}`;
        outputStr += `\n### TIER 3: BULK TRUNCATION\n(Total other cards: ${remaining.length}${bulkSamples}...)`;

        return outputStr;
    } else {
        // MTG Tiered Logic (Phase 4 Adaptive)
        const lands = collection.filter(c => (String(c.full_type_line) || c.card_type || "").includes("Land"));
        const spells = collection.filter(c => !tier1.includes(c) && !lands.includes(c));

        const getManaSynthesis = (landsCount: Card[]) => {
            const types = { fetch: 0, shock: 0, dual: 0, utility: 0, basic: 0 };
            const prod: Record<string, number> = {};
            landsCount.forEach(l => {
                const text = (String(l.oracle_text) || "").toLowerCase();
                if (text.includes("pay 1 life") && text.includes("search your library")) types.fetch++;
                else if (text.includes("pay 2 life") && text.includes("enters the battlefield tapped")) types.shock++;
                else if (l.rarity === "rare" && String(l.full_type_line)?.includes(" — ")) types.dual++;
                else if (String(l.full_type_line)?.includes("Basic")) types.basic++;
                else types.utility++;

                ((l.produced_mana as string[]) || []).forEach((m: string) => prod[m] = (prod[m] || 0) + 1);
            });
            return `Lands: ${landsCount.length} [Basic:${types.basic}, Fetch:${types.fetch}, Shock:${types.shock}, Tech:${types.utility}] | Prod: [${Object.entries(prod).map(([k, v]) => `${k}:${v}`).join(",")}]`;
        };

        const getFunctionalClustering = (cards: Card[]) => {
            const roles: Record<string, number> = { "Removal/Interaction": 0, "Mana Ramp": 0, "Card Draw": 0, "Other": 0 };
            cards.forEach(c => {
                const text = (String(c.oracle_text) || "").toLowerCase();
                if (text.includes("destroy") || text.includes("exile") || text.includes("counter target")) roles["Removal/Interaction"]++;
                else if (text.includes("add ") || text.includes("search your library for a land")) roles["Mana Ramp"]++;
                else if (text.includes("draw ") || text.includes("scry")) roles["Card Draw"]++;
                else roles["Other"]++;
            });
            return Object.entries(roles).filter(([_, v]) => v > 0).map(([k, v]) => `${k}: ${v} cards`).join(" | ");
        };

        const formatMtg = (c: Card) => `• ${c.card_name} [${c.full_type_line || c.card_type}] CMC:${c.cmc} ×${c.quantity} id:${c.card_id}${c.oracle_text ? ` — "${String(c.oracle_text).slice(0, 80)}"` : ""}`;

        let outputStr = `### TIER 1: STRATEGIC SIGNAL (Capped at ${tier1Limit})\n${tier1.map(formatMtg).join("\n") || "None"}\n`;
        if (overflow.length > 0) outputStr += `\n*Note: ${overflow.length} high-signal cards were truncated to prevent API overwhelm.*\n`;

        outputStr += `\n### MANA BASE SYNTHESIS\n${getManaSynthesis(lands)}\n`;
        outputStr += `\n### FUNCTIONAL SUPPORT BUCKETS\n${getFunctionalClustering(spells)}\n`;
        outputStr += `\n### COLLECTION CURVE HISTOGRAM (Lvl/Rank)\n${getCurveDensity(collection)}\n`;

        const bulkCount = spells.filter(c => !isHighSignal(c)).length;
        const bulkSamples = isExtreme ? "" : ` | Samples: ${spells.slice(0, 5).map(c => c.card_name).join(", ")}`;
        outputStr += `\n### TIER 3: BULK TRUNCATION\n(Total other cards: ${bulkCount}${bulkSamples}...)`;

        return outputStr;
    }
}

// ─── HELPER: Build Analyze Prompt ───
export function buildAnalyzePrompt(game: string, format: string | undefined, collection: Collection, competitiveMode: string, isBeginner?: boolean) {
    const competitiveDirective = competitiveMode === "max"
        ? `\n\nCOMPETITIVE MODE: MAXIMUM WIN RATE. Prioritize PROVEN tournament strategies, optimal ratios, meta staples, and mathematically correct builds.`
        : `\n\nCOMPETITIVE MODE: CREATIVE WINS. Build decks that win through UNEXPECTED synergies and clever card interactions.`;

    const beginnerDirective = isBeginner
        ? `\n\n${BEGINNER_WINNABILITY_DOCTRINE}\n\n${ULTIMATE_BEGINNER_RESILIENCE}\n\n${RETENTION_ENGINE_V2}\n\n${DOCTRINAL_FLEXIBILITY_V3}\n\nBEGINNER FRIENDLY & WINNABILITY FOCUS: Prioritize strategies with a high "Floor" and high "Momentum." Look for scaling threats and comeback potential. Explain the strategy simply.`
        : "";

    let summary: string;
    let gameSpecific: string;

    if (game === "yugioh") {
        summary = formatCollectionTiered("yugioh", collection, undefined, undefined, isBeginner);
        const knowledge = isBeginner ? YGO_BEGINNER_FRIENDLY_PROFILE : YGO_META_KNOWLEDGE;
        gameSpecific = `GAME: Yu-Gi-Oh!\n${knowledge}`;
    } else if (game === "pokemon") {
        summary = formatCollectionTiered("pokemon", collection, undefined, undefined, isBeginner);
        const knowledge = isBeginner ? POKEMON_BEGINNER_FRIENDLY_PROFILE : POKEMON_META_KNOWLEDGE;
        gameSpecific = `GAME: Pokémon TCG\n${knowledge}`;
    } else {
        // Default to MTG
        let knowledge = competitiveMode === "max" ? MTG_MAX_WIN_PROFILES : MTG_CREATIVE_WIN_PROFILES;
        if (isBeginner) knowledge = MTG_BEGINNER_FRIENDLY_PROFILE;
        
        summary = formatCollectionTiered("mtg", collection, undefined, undefined, isBeginner);
        gameSpecific = `GAME: Magic: The Gathering (Modern Format)\n${knowledge}`;
    }

    const prompt = `${CREATIVE_ANALYSIS_PREAMBLE}\n\n${gameSpecific}${competitiveDirective}${beginnerDirective}\n\n${LARGE_COLLECTION_RESILIENCE}`;

    return { prompt, summary };
}

// ─── HELPER: Build Build Prompt ───
export function buildBuildPrompt(game: string, format: string | undefined, archetype: string | undefined, customPrompt: string | undefined, collection: Collection, competitiveMode: string, isBeginner?: boolean) {
    const competitiveBuildDirective = competitiveMode === "max"
        ? `\n\nCOMPETITIVE MODE: MAXIMUM WIN RATE ACTIVATED. Prioritize consistency and power ceiling over fun.`
        : `\n\nCOMPETITIVE MODE: CREATIVE WINS. Find unexpected synergies and hidden gems.`;

    const beginnerBuildDirective = isBeginner
        ? `\n\n${BEGINNER_WINNABILITY_DOCTRINE}\n\n${ULTIMATE_BEGINNER_RESILIENCE}\n\n${RETENTION_ENGINE_V2}\n\n${DOCTRINAL_FLEXIBILITY_V3}\n\nBEGINNER FRIENDLY FOCUS: Apply DECISION TREE PRUNING and the RULE OF 12. Optimize for MOMENTUM and SWING WINDOWS. Ensure visible power growth every turn. Aim for Complexity Rating < 2.0, Winnability Rating > 9.5, Momentum Score > 9.0, and Swing Window Score > 8.0.`
        : "";

    let summary: string;
    let copyLimit: number;
    let _deckSize: number;
    let gameRules: string;
    let archetypeDesc: string;

    const jsonSchema = `RESPOND WITH ONLY VALID JSON — no markdown, no commentary:
{
  "name": "Evocative Creative Name",
  "archetype": "strategy-id",
  "strategy_notes": "🎯 Main Win Condition: ...\\n⚡ 3-Turn Script: [Explicit moves for T1, T2, T3]\\n🃏 Opening Priorities: ...\\n🔄 Sequencing: ...\\n🛡️ Matchup Adaptation: ...\\n⚠️ Zero-Mistake Warnings: ...\\n💡 Main Play Loop: ...",
  "signature_play": {
    "title": "Evocative Title",
    "description": "...",
    "sequence": ["Step 1", "Step 2", "Step 3"]
  },
  "hidden_gem": {
    "card_name": "Exact Card Name",
    "reason": "..."
  },
  "cards": [{"card_id": "exact_id_from_collection", "card_name": "...", "card_image_url": "...", "card_type": "...", "quantity": N}],
  "total_cards": N,
  "complexity_rating": N,
  "winnability_rating": N,
  "momentum_score": N,
  "swing_window_score": N
}

CRITICAL RULES:
- complexity_rating: 1-10
- winnability_rating: 1-10
- momentum_score: 1-10 (Visible growth/Progress every turn)
- swing_window_score: 1-10 (Comeback potential/Resilience)
- Use ONLY card_ids that EXACTLY match those in provided collection.`;

    if (game === "yugioh") {
        _deckSize = 40;
        copyLimit = 3;
        summary = formatCollectionTiered("yugioh", collection, archetype, customPrompt, isBeginner);
        const knowledge = isBeginner ? YGO_BEGINNER_FRIENDLY_PROFILE : YGO_META_KNOWLEDGE;
        gameRules = `${knowledge}\nCONSTRUCTION: EXACTLY 40 Main Deck cards. 0-15 Extra Deck.`;
        archetypeDesc = customPrompt ? `CUSTOM BUILD REQUEST: "${customPrompt}"` : `Build a "${archetype}" strategy.`;
    } else if (game === "pokemon") {
        _deckSize = 60;
        copyLimit = 4;
        summary = formatCollectionTiered("pokemon", collection, archetype, customPrompt, isBeginner);
        const knowledge = isBeginner ? POKEMON_BEGINNER_FRIENDLY_PROFILE : POKEMON_META_KNOWLEDGE;
        gameRules = `${knowledge}\nCONSTRUCTION: Exactly 60 cards. Max 4 copies of any card (except Basic Energy).`;
        archetypeDesc = customPrompt ? `CUSTOM BUILD REQUEST: "${customPrompt}"` : `Build a "${archetype}" deck.`;
    } else {
        // Default to MTG
        let knowledge = competitiveMode === "max" ? MTG_MAX_WIN_PROFILES : MTG_CREATIVE_WIN_PROFILES;
        if (isBeginner) knowledge = MTG_BEGINNER_FRIENDLY_PROFILE;
        _deckSize = 60;
        copyLimit = 4;
        summary = formatCollectionTiered("mtg", collection, archetype, customPrompt, isBeginner);
        gameRules = `${knowledge}\nCONSTRUCTION: Exactly 60 cards. Apply Frank Karsten's math.`;
        archetypeDesc = customPrompt ? `CUSTOM BUILD REQUEST: "${customPrompt}"` : `Build a "${archetype}" deck.`;
    }

    const prompt = `${CREATIVE_BUILD_PREAMBLE}\n\nGAME RULES: ${gameRules}\n\n${LARGE_COLLECTION_RESILIENCE}\n\n${archetypeDesc}${competitiveBuildDirective}${beginnerBuildDirective}\n\n${jsonSchema}`;

    return { prompt, summary, copyLimit };
}

// ─── HELPER: Build Refine Prompt ───
export function buildRefinePrompt(game: string, format: string | undefined, currentDeck: Deck, userFeedback: string, collection: Collection, competitiveMode: string, isBeginner?: boolean) {
    let summary: string;
    let gameRules: string;

    const beginnerRefineDirective = isBeginner
        ? `\n\n${BEGINNER_WINNABILITY_DOCTRINE}\n\n${ULTIMATE_BEGINNER_RESILIENCE}\n\n${RETENTION_ENGINE_V2}\n\n${DOCTRINAL_FLEXIBILITY_V3}\n\nBEGINNER FRIENDLY FOCUS: Maintain ease of play. Aim for high ratings across all categories.`
        : "";

    if (game === "yugioh") {
        const knowledge = isBeginner ? YGO_BEGINNER_FRIENDLY_PROFILE : YGO_META_KNOWLEDGE;
        gameRules = knowledge;
        summary = formatCollectionTiered("yugioh", collection, undefined, userFeedback, isBeginner);
    } else if (game === "pokemon") {
        const knowledge = isBeginner ? POKEMON_BEGINNER_FRIENDLY_PROFILE : POKEMON_META_KNOWLEDGE;
        gameRules = knowledge;
        summary = formatCollectionTiered("pokemon", collection, undefined, userFeedback, isBeginner);
    } else {
        let knowledge = competitiveMode === "max" ? MTG_MAX_WIN_PROFILES : MTG_CREATIVE_WIN_PROFILES;
        if (isBeginner) knowledge = MTG_BEGINNER_FRIENDLY_PROFILE;
        gameRules = knowledge;
        summary = formatCollectionTiered("mtg", collection, undefined, userFeedback, isBeginner);
    }

    const jsonSchema = `RESPOND WITH ONLY VALID JSON:
{
  "name": "Refined Deck Name",
  "archetype": "strategy-id",
  "strategy_notes": "...",
  "signature_play": { "title": "...", "description": "...", "sequence": [] },
  "hidden_gem": { "card_name": "...", "reason": "..." },
  "cards": [],
  "total_cards": N,
  "complexity_rating": N,
  "winnability_rating": N,
  "momentum_score": N,
  "swing_window_score": N
}`;

    const prompt = `Refine this deck list based on: "${userFeedback}".\n\n${gameRules}\n\n${LARGE_COLLECTION_RESILIENCE}\n\n${beginnerRefineDirective}\n\n${jsonSchema}`;

    return { prompt, summary };
}

export const YGO_OUTPUT_CONTRACT = `
STRICT INVENTORY DECK CONSTRUCTION MODE
HARD RULES: Main EXACTLY 40, Extra 0–15.
OUTPUT STRICT JSON ONLY.
`;
