import { YGO_META_KNOWLEDGE, YGO_BEGINNER_FRIENDLY_PROFILE } from "../prompts/yugioh.ts";
import { MTG_MAX_WIN_PROFILES, MTG_CREATIVE_WIN_PROFILES, MTG_BEGINNER_FRIENDLY_PROFILE } from "../prompts/mtg.ts";
import { POKEMON_META_KNOWLEDGE, POKEMON_BEGINNER_FRIENDLY_PROFILE } from "../prompts/pokemon.ts";
import { ONEPIECE_META_KNOWLEDGE, ONEPIECE_BEGINNER_FRIENDLY_PROFILE } from "../prompts/onepiece.ts";
import { CREATIVE_ANALYSIS_PREAMBLE, CREATIVE_BUILD_PREAMBLE, LARGE_COLLECTION_RESILIENCE, BEGINNER_WINNABILITY_DOCTRINE, ULTIMATE_BEGINNER_RESILIENCE, RETENTION_ENGINE_V2, DOCTRINAL_FLEXIBILITY_V3 } from "../prompts/doctrines.ts";
import { Card, Collection, Deck } from "../types.ts";

// ─── PHASE 16: HYPER-SYNERGETIC EMERGENCE & MULTI-SCENARIO ROBUSTNESS ───

/**
 * Phase 16 Collection Intelligence:
 * Focuses on 'Synergy Intersection Maximization', 'Deep Chain Amplification', and 'Composite Emergent Power'.
 */
function formatCollectionTiered(game: string, collection: Collection, archetype?: string, customPrompt?: string, isBeginner?: boolean) {
    const signalTerms = [
        ...(archetype ? archetype.toLowerCase().split(/\s+/) : []),
        ...(customPrompt ? customPrompt.toLowerCase().split(/\s+/) : []),
    ].filter(t => t.length > 3);

    // 1. DYNAMIC MECHANICAL HEATMAP (Expanded niche & interaction tags)
    const getMechanicalHeatmap = (cards: Card[], game: string) => {
        const heatmap: Record<string, number> = {};
        const keys: Record<string, string[]> = {
            mtg: ["artifact", "enchantment", "graveyard", "sacrifice", "counter", "token", "discard", "draw", "ramp", "blink", "reanimate", "landfall", "convoke", "delirium", "prowess", "spellslinger", "cascade", "evoke", "poison", "life-drain", "modified", "proliferate", "stifle", "initiative", "venture", "daybound"],
            yugioh: ["special summon", "banish", "gy", "add from deck", "negate", "tribute", "fusion", "link", "xyz", "ritual", "pendulum", "destroy", "pierce", "direct attack", "non-target", "quick effect", "hand trap", "floodgate", "bounce", "mill", "continuous", "burn", "equip", "token"],
            pokemon: ["lost zone", "discard", "energy acceleration", "ability", "draw", "search", "bench", "tera", "ancient", "future", "stellar", "retreat", "tool", "stadium", "status", "spread", "math-fixer", "comeback", "mill", "lock", "prize-manipulation", "energy-move", "v-union", "ace spec"],
            onepiece: ["blocker", "rush", "don!!", "counter", "trigger", "bounce", "ko", "draw", "search", "trash", "rest", "active", "banish", "leader", "power boost", "cost reduction", "life", "ramp"]
        };
        const activeKeys = keys[game as keyof typeof keys] || [];
        cards.forEach(c => {
            const text = `${c.card_name} ${c.oracle_text || c.description || ""} ${c.full_type_line || c.card_type || ""} ${c.archetype || ""}`.toLowerCase();
            activeKeys.forEach(k => { if (text.includes(k)) heatmap[k] = (heatmap[k] || 0) + c.quantity; });
        });
        return heatmap;
    };

    const heatmap = getMechanicalHeatmap(collection, game);

    // 2. PHASE 16 DYNAMIC SCORING (Synergy Intersection Maximization)
    const getScoredCards = (cards: Card[], heatmap: Record<string, number>) => {
        return cards.map(c => {
            const text = `${c.card_name} ${c.oracle_text || c.description || ""}`.toLowerCase();
            const hubs = Object.keys(heatmap).filter(k => text.includes(k));
            let synergy = 0;
            hubs.forEach(k => { synergy += heatmap[k]; });
            
            // Phase 16: Intersection Multiplier (Favoring cards connecting 3+ hubs)
            const intersectionMultiplier = hubs.length >= 3 ? 2.5 : hubs.length === 2 ? 1.5 : 1.0;
            
            // Phase 16: Deep Chain Detection (Looking for longer interaction sequences)
            const chainKeywords = (text.match(/whenever|if|then|instead|also|additional|after|before/g) || []).length;
            const chainBonus = chainKeywords >= 4 ? 40 : chainKeywords >= 2 ? 15 : 0;

            // Bulk Novelty Weighting (Low-rarity high-impact fusions)
            const isBulk = ["common", "uncommon", "basic"].includes((String(c.rarity) || "").toLowerCase());
            const bulkNoveltyBonus = (isBulk && hubs.length >= 2) ? 25 : 0;
            const redundancyBonus = c.quantity >= 4 ? 30 : c.quantity === 3 ? 15 : 0;

            const totalScore = (synergy * intersectionMultiplier) + chainBonus + bulkNoveltyBonus + redundancyBonus;
            
            return { ...c, phase16_score: Math.floor(totalScore), hubs_supported: hubs, chain_triggers: chainKeywords };
        }).sort((a, b) => (b.phase16_score || 0) - (a.phase16_score || 0));
    };

    const scored = getScoredCards(collection, heatmap);

    // 3. SCENARIO ROBUSTNESS DIAGNOSTICS (Abstract Stress-Testing)
    const getScenarioDiagnostics = (cards: Card[], game: string) => {
        const d = { 
            disruption_resilience: 0, // survival against meta interference
            bulk_integration: 0,      // usage of common chains
            scenario_coverage: 0,     // versatility across interactions
            mobility_index: 0,        // pivot capability
            combo_integrity: 0        // length of emergent chains detected
        };
        cards.forEach(c => {
            const text = (c.oracle_text || c.description || "").toString().toLowerCase();
            if (text.includes("cannot be") || text.includes("indestructible") || text.includes("protection") || text.includes("ward") || text.includes("unaffected")) d.disruption_resilience += c.quantity;
            if (c.quantity >= 4) d.bulk_integration += c.quantity;
            
            const versatileTerms = (text.match(/any|all|choice|either|modal|instead|also/g) || []).length;
            d.scenario_coverage += (versatileTerms * c.quantity);
            
            if (game === "pokemon" && (text.includes("retreat") || text.includes("switch") || text.includes("move"))) d.mobility_index += c.quantity;
            if (game === "yugioh" && (text.includes("special summon") || text.includes("quick effect"))) d.mobility_index += c.quantity;
            if (game === "mtg" && (text.includes("haste") || text.includes("flash") || text.includes("free"))) d.mobility_index += c.quantity;
            if (game === "onepiece" && (text.includes("rush") || text.includes("don!!") || text.includes("active"))) d.mobility_index += c.quantity;

            const chainTerms = (text.match(/whenever|if|then|additional/g) || []).length;
            if (chainTerms >= 3) d.combo_integrity += c.quantity;
        });
        return d;
    };

    const diag = getScenarioDiagnostics(collection, game);
    const heatmapSummary = Object.entries(heatmap).sort((a, b) => b[1] - a[1]).slice(0, 18).map(([k, v]) => `${k}:${v}`).join(" | ");

    let summary = `### PHASE 16: CROSS-SCENARIO INTELLIGENCE\n`;
    summary += `SCENARIO DIAGS: Resilience:${diag.disruption_resilience} | Bulk Efficiency:${diag.bulk_integration} | Scenario Coverage:${diag.scenario_coverage} | Mobility Index:${diag.mobility_index} | Combo Integrity:${diag.combo_integrity}\n`;
    summary += `MECHANICAL DENSITY HEATMAP: ${heatmapSummary}\n`;
    
    const novelBulkChains = scored.filter(c => c.quantity >= 4 && c.hubs_supported.length >= 2).slice(0, 20);
    summary += `EMERGENT BULK CHAOS ENGINES: ${novelBulkChains.map(e => `${e.card_name} (Hubs: ${e.hubs_supported.join(",")}, ChainPotential: ${e.chain_triggers})`).join(" | ")}\n`;

    if (game === "pokemon") {
        const getEvolutionLines = (cards: Card[]) => {
            const lines: Record<string, string[]> = {};
            cards.forEach(c => { if (c.evolves_from) { const key = String(c.evolves_from); if (!lines[key]) lines[key] = []; lines[key].push(c.card_name); } });
            return Object.entries(lines).slice(0, 15).map(([base, evos]) => `${base}→${evos.join(",")}`).join(" | ");
        };
        summary += `EVOLUTION NETWORKS: ${getEvolutionLines(collection)}\n`;
    }

    summary += `\n### TOP PHASE 16 CANDIDATES (RANKED BY SYNERGY INTERSECTION)\n`;
    summary += scored.slice(0, 120).map(c => `- ${c.card_name} [${c.card_type}] Qty:${c.quantity} Score:${c.phase16_score} Intersections:${c.hubs_supported.join("/")} id:${c.card_id}`).join("\n");
    
    return summary;
}

// ─── HELPER: Build Analyze Prompt ───
export function buildAnalyzePrompt(game: string, format: string | undefined, collection: Collection, competitiveMode: string, isBeginner?: boolean) {
    const preamble = `ROLE: PHASE 16 MASTER STRATEGIST (HYPER-SYNERGETIC EMERGENCE)
OBJECTIVE: Produce 5-9 distinct deck strategies by maximizing 'Synergy Intersection' and exploring historically uncombined interactions.

PHASE 16 PRIORITIES:
1. MAXIMIZE SYNERGY INTERSECTIONS: Prioritize cards that trigger the highest number of independent emergent chains. Favor cards connecting 3+ hubs simultaneously.
2. NOVEL INTERACTION BIAS: Actively explore interactions with low-rarity bulk to maximize rogue creativity. Look for bulk card chains longer than 3 steps.
3. LOGICAL STRESS-TESTING: Simulate probable resilience against Board Wipes + Hand-Lock + Mobility Restrictions + Opponent Counter-Tech + Sequence Breaks.
4. PROBABILISTIC RANKING: Rank candidate decks by a combined 'Emergent Power Score' (Rogue Potential × Scenario Coverage).

REQUIRED CANDIDATES (DYNAMICALLY EXPAND):
1. THE META-ADAPTIVE: Tournament-ready list utilizing available staples.
2. THE ROGUE FUSION: An unexpected hybrid combining multiple high-density hubs with novel interaction chains.
3. THE BULK POWERHOUSE: Strategy built entirely around Qty 4+ cards, maximizing redundancy as a core feature.
4. CHAOS OVERLAP: A creative synergy chain using versatility hubs (cards that support 3+ mechanics).
5. THE RESILIENT HYBRID: A deck designed to pivot win-conditions under high-disruption scenarios.
6. [DYNAMIC] LONG-CHAIN EXPERIMENT: Only if bulk engines > 3 cards are detected.
7. [DYNAMIC] EXPERIMENTAL CROSS-FUSION: High-risk, high-reward synergy found outside known meta archetypes.

For each, provide HUMAN-READABLE reasoning summaries explaining emergent tactics without internal technical jargon.`;

    const summary = formatCollectionTiered(game, collection, undefined, undefined, isBeginner);
    const gameSpecific = `GAME: ${game}\n${game === "mtg" ? MTG_CREATIVE_WIN_PROFILES : game === "yugioh" ? YGO_META_KNOWLEDGE : game === "onepiece" ? ONEPIECE_META_KNOWLEDGE : POKEMON_META_KNOWLEDGE}`;

    const prompt = `${preamble}\n\n${gameSpecific}\n\n${CREATIVE_ANALYSIS_PREAMBLE}\n\n${LARGE_COLLECTION_RESILIENCE}`;
    return { prompt, summary };
}

// ─── HELPER: Build Build Prompt ───
export function buildBuildPrompt(game: string, format: string | undefined, archetype: string | undefined, customPrompt: string | undefined, collection: Collection, competitiveMode: string, isBeginner?: boolean) {
    const preamble = `ROLE: PHASE 16 CONSTRUCTOR (ADAPTIVE ARCHITECT)
PHASE 16 CONSTRUCTION PROTOCOLS:
1. MAXIMIZE NOVEL CHAINS: Favor combinations that unlock interactions not present in typical meta decks. 
2. MULTI-ROLE OPTIMIZATION: Treat every card as a multi-purpose tool (Mobility, Control, Finishing, Engine). Select tech pieces that maximize coverage against identified gaps first.
3. BULK VALORIZATION: Prioritize Qty 4+ bulk that connects multiple hubs or reinforces deep emergent chains.
4. STRESS-TESTING SIMULATION: Logically assess robustness against simultaneous disruption scenarios (Wipes, Locks, Counters, Breaks). Swap pieces to maximize probability of survival.
5. EMERGENT POWER SCORE: Calculate a composite rating combining Synergy Intersection, Scenario Coverage, Bulk Integration, and Deep Chain Viability.

ANNOTATION: [Role] Detailed human-readable explanation of why this card is essential emergent glue or multi-role tech.`;

    const jsonSchema = `RESPOND WITH ONLY VALID JSON:
{
  "name": "Creative Strategy Name",
  "archetype": "strategy-id",
  "rogue_strategy_summary": "Explanation of emergent tactics, hybrid fusions, and novel chains enabled by this specific pool.",
  "robustness_assessment": "Logical simulation of how this deck survives multiple disruption types (Wipes, Locks, Tech).",
  "cards": [
    {
      "card_id": "...", 
      "card_name": "...", 
      "quantity": N, 
      "role_annotation": "[Role] Explanation of the multi-role value."
    }
  ],
  "total_cards": 60,
  "phase16_metrics": {
    "emergent_power_score": 1-10,
    "scenario_coverage": 1-10,
    "bulk_integration_efficiency": 1-10,
    "chain_length_viability": 1-10
  },
  "strategy_notes": "🎯 Win Condition Hubs: ...\\n⚡ Pivot & Mobility Logic: ...\\n🛡️ Resilience & Comeback Loops: ..."
}`;

    const summary = formatCollectionTiered(game, collection, archetype, customPrompt, isBeginner);
    const prompt = `${preamble}\n\n${summary}\n\nBuild: ${customPrompt || archetype}\n\n${jsonSchema}`;
    return { prompt, summary, copyLimit: 4 };
}

// ─── HELPER: Build Refine Prompt ───
export function buildRefinePrompt(game: string, format: string | undefined, currentDeck: Deck, userFeedback: string, collection: Collection, competitiveMode: string, isBeginner?: boolean) {
    const summary = formatCollectionTiered(game, collection, undefined, userFeedback, isBeginner);
    const prompt = `Refine based on: "${userFeedback}". 
    Apply Phase 16 Synergy Optimization: Maximize multi-role utility and ensure the highest possible 'Emergent Power Score' is achieved while addressing user concerns.
    
    JSON Schema:
    {
      "name": "Refined Strategy Name",
      "rogue_strategy_summary": "...",
      "robustness_assessment": "...",
      "cards": [{"card_id": "...", "card_name": "...", "quantity": N, "role_annotation": "..."}],
      "total_cards": N,
      "phase16_metrics": {...}
    }`;
    return { prompt, summary };
}

export const YGO_OUTPUT_CONTRACT = `
STRICT INVENTORY DECK CONSTRUCTION MODE
HARD RULES: Main EXACTLY 40, Extra 0–15.
OUTPUT STRICT JSON ONLY.
`;
