import { YGO_META_KNOWLEDGE, YGO_BEGINNER_FRIENDLY_PROFILE } from "../prompts/yugioh.ts";
import { MTG_MAX_WIN_PROFILES, MTG_CREATIVE_WIN_PROFILES, MTG_BEGINNER_FRIENDLY_PROFILE } from "../prompts/mtg.ts";
import { POKEMON_META_KNOWLEDGE, POKEMON_BEGINNER_FRIENDLY_PROFILE } from "../prompts/pokemon.ts";
import { CREATIVE_ANALYSIS_PREAMBLE, CREATIVE_BUILD_PREAMBLE, LARGE_COLLECTION_RESILIENCE, BEGINNER_WINNABILITY_DOCTRINE, ULTIMATE_BEGINNER_RESILIENCE, RETENTION_ENGINE_V2, DOCTRINAL_FLEXIBILITY_V3 } from "../prompts/doctrines.ts";
import { Card, Collection, Deck } from "../types.ts";

// ─── HELPER: Semantic Compression (Phase 11: Cross-Archetype Fusion & Tech Pocketing) ───
function formatCollectionTiered(game: string, collection: Collection, archetype?: string, customPrompt?: string, isBeginner?: boolean) {
    const signalTerms = [
        ...(archetype ? archetype.toLowerCase().split(/\s+/) : []),
        ...(customPrompt ? customPrompt.toLowerCase().split(/\s+/) : []),
    ].filter(t => t.length > 3);

    // 1. DYNAMIC MECHANICAL HEATMAP
    const getMechanicalHeatmap = (cards: Card[], game: string) => {
        const heatmap: Record<string, number> = {};
        const keys: Record<string, string[]> = {
            mtg: ["artifact", "enchantment", "graveyard", "sacrifice", "counter", "token", "discard", "draw", "ramp", "blink", "reanimate", "landfall", "convoke", "delirium"],
            yugioh: ["special summon", "banish", "gy", "add from deck", "negate", "tribute", "fusion", "link", "xyz", "ritual", "pendulum", "destroy", "set", "trap"],
            pokemon: ["lost zone", "discard", "energy acceleration", "ability", "draw", "search", "bench", "tera", "ancient", "future", "stellar", "retreat", "tool", "stadium"]
        };
        const activeKeys = keys[game === "mtg" ? "mtg" : game === "yugioh" ? "yugioh" : "pokemon"] || [];
        cards.forEach(c => {
            const text = `${c.card_name} ${c.oracle_text || c.description || ""} ${c.full_type_line || c.card_type || ""}`.toLowerCase();
            activeKeys.forEach(k => { if (text.includes(k)) heatmap[k] = (heatmap[k] || 0) + c.quantity; });
        });
        return heatmap;
    };

    const heatmap = getMechanicalHeatmap(collection, game);

    // 2. TECH POCKET IDENTIFICATION (High Impact, Low Density)
    const getTechPockets = (cards: Card[], game: string) => {
        const techs: string[] = [];
        const techKeywords: Record<string, string[]> = {
            mtg: ["board wipe", "destroy all", "exile target", "counterspell", "protection", "indestructible"],
            yugioh: ["banish all", "negate the activation", "unaffected", "cannot be targeted", "raigeki"],
            pokemon: ["canceling cologne", "enhanced hammer", "temple of sinnoh", "lost vacuum", "unfair stamp", "prime catcher"]
        };
        const activeTechs = techKeywords[game as keyof typeof techKeywords] || [];
        cards.forEach(c => {
            const text = `${c.card_name} ${c.oracle_text || c.description || ""}`.toLowerCase();
            if (activeTechs.some(k => text.includes(k))) techs.push(`${c.card_name} (x${c.quantity})`);
        });
        return [...new Set(techs)].slice(0, 10);
    };

    // 3. POWER CENTER DISCOVERY (Build-Arounds)
    const getPowerCenters = (cards: Card[], heatmap: Record<string, number>) => {
        return cards
            .filter(c => c.quantity >= 2 || ["rare", "mythic", "ultra rare", "secret rare"].includes((String(c.rarity) || "").toLowerCase()))
            .map(c => {
                const text = `${c.card_name} ${c.oracle_text || c.description || ""}`.toLowerCase();
                let synergyScore = 0;
                Object.entries(heatmap).forEach(([k, v]) => { if (text.includes(k)) synergyScore += v; });
                return { name: c.card_name, score: synergyScore, quantity: c.quantity };
            })
            .sort((a, b) => b.score - a.score)
            .slice(0, 12);
    };

    // 4. ARCHETYPE OVERLAP & FUSION ANALYSIS
    const getFusionPotential = (heatmap: Record<string, number>, game: string) => {
        const topHubs = Object.entries(heatmap).sort((a, b) => b[1] - a[1]).slice(0, 4).map(h => h[0]);
        if (topHubs.length < 2) return "Single-focus collection detected.";
        return `High synergy overlap between ${topHubs.join(" and ")}. Consider fusing these mechanics.`;
    };

    const isKeyStaple = (c: Card) => {
        const name = c.card_name.toLowerCase();
        const mtgStaples = ["sol ring", "counterspell", "swords to plowshares", "lightning bolt", "brainstorm", "dark ritual", "path to exile", "thoughtseize", "fatal push", "orcish bowmasters", "the one ring", "sheoldred", "ragavan", "esper sentinel"];
        const ygoStaples = ["ash blossom", "maxx \"c\"", "nibiru", "infinite immanence", "effect veiler", "called by the grave", "ghost belle", "harpie's feather duster", "pot of prosperity", "triple tactics", "s:p little knight", "divine arsenal"];
        const pkmStaples = ["iono", "boss's orders", "professor's research", "nest ball", "ultra ball", "arven", "rare candy", "super rod", "buddy-buddy poffin", "earthen vessel", "superior energy retrieval", "prime catcher", "fezandipiti ex", "squawkabilly ex", "lumineon v", "radiant greninja"];

        if (game === "mtg") return mtgStaples.some(s => name.includes(s));
        if (game === "yugioh") return ygoStaples.some(s => name.includes(s));
        if (game === "pokemon") return pkmStaples.some(s => name.includes(s)) || name.includes("radiant") || name.includes("ace spec");
        return false;
    };

    const isHighSignal = (c: Card) => {
        if (isKeyStaple(c)) return true;
        const text = `${c.card_name} ${c.oracle_text || c.description || ""} ${c.full_type_line || c.card_type || ""}`.toLowerCase();
        const matchesSignal = signalTerms.some(term => text.includes(term));
        const isRare = ["rare", "mythic", "ultra rare", "secret rare", "illustration rare", "special illustration rare", "hyper rare", "shiny rare"].includes((String(c.rarity) || "").toLowerCase());
        const isHubGlue = c.quantity >= 4 && Object.entries(heatmap).some(([k, v]) => v > 15 && text.includes(k));
        return matchesSignal || isRare || isHubGlue;
    };

    const tier1Limit = isBeginner ? 150 : 100; 
    const fullTier1 = collection.filter(isHighSignal);
    const tier1 = fullTier1.slice(0, tier1Limit);
    const remaining = collection.filter(c => !tier1.includes(c));
    const powerCenters = getPowerCenters(collection, heatmap);
    const techPockets = getTechPockets(collection, game);
    const fusionViability = getFusionPotential(heatmap, game);

    // 5. SYSTEM DIAGNOSTICS
    const getDiagnostics = (cards: Card[], game: string) => {
        const d: Record<string, number> = { engine: 0, payoff: 0, interaction: 0, mobility: 0 };
        cards.forEach(c => {
            const text = (c.oracle_text || c.description || "").toString().toLowerCase();
            if (text.includes("draw") || text.includes("search") || text.includes("add from deck")) d.engine += c.quantity;
            if (text.includes("destroy") || text.includes("exile") || text.includes("negate") || text.includes("counter target")) d.interaction += c.quantity;
            if (text.includes("switch") || text.includes("retreat") || text.includes("move") || text.includes("haste") || text.includes("special summon")) d.mobility += c.quantity;
            
            if (game === "mtg" && Number(c.cmc) >= 5) d.payoff += c.quantity;
            else if (game === "yugioh" && Number(c.atk) >= 2500) d.payoff += c.quantity;
            else if (game === "pokemon" && Number(c.hp) >= 250) d.payoff += c.quantity;
        });
        return d;
    };

    const diag = getDiagnostics(collection, game);
    const heatmapStr = Object.entries(heatmap).sort((a, b) => b[1] - a[1]).filter(([_, v]) => v >= 5).map(([k, v]) => `${k}:${v}`).join(" | ");
    
    let summary = `### POWER CENTERS\n${powerCenters.map(p => `${p.name} (Qty:${p.quantity}, Synergy:${p.score})`).join(" | ")}\n`;
    summary += `\n### MECHANICAL HEATMAP\n${heatmapStr}\n`;
    summary += `\n### FUSION VIABILITY\n${fusionViability}\n`;
    summary += `\n### TECH POCKETS (High-Impact Techs)\n${techPockets.join(" | ") || "None detected"}\n`;
    summary += `\n### SYSTEM DIAGNOSTICS\nEngine Strength: ${diag.engine} | Payoff density: ${diag.payoff} | Interaction: ${diag.interaction} | Mobility: ${diag.mobility}\n`;

    if (game === "yugioh") {
        const formatYgo = (c: Card) => `- ${c.card_name} [${c.raw_type || c.card_type}] ATK:${c.atk ?? "?"} DEF:${c.def ?? "?"} Lvl:${c.level ?? "?"} x${c.quantity} id:${c.card_id}`;
        return summary + `\n### TIER 1: HIGH-VALUE PIECES\n${tier1.map(formatYgo).join("\n") || "None"}\n\n### BULK REINFORCEMENTS\n${remaining.slice(0, 20).map(c => c.card_name).join(", ")}... (+${remaining.length} more)`;
    } else if (game === "pokemon") {
        const formatPkm = (c: Card) => `- ${c.card_name} [${c.card_type}] HP:${c.hp ?? "?"} Ret:${c.retreat_cost ?? "?"} x${c.quantity} id:${c.card_id}`;
        const getEvolutionLines = (cards: Card[]) => {
            const lines: Record<string, string[]> = {};
            cards.forEach(c => { if (c.evolves_from) { const key = String(c.evolves_from); if (!lines[key]) lines[key] = []; lines[key].push(c.card_name); } });
            return Object.entries(lines).slice(0, 15).map(([base, evos]) => `${base}→${evos.join(",")}`).join(" | ");
        };
        return summary + `\n### TIER 1: HIGH-VALUE PIECES\n${tier1.map(formatPkm).join("\n") || "None"}\n\n### EVOLUTION NETWORKS\n${getEvolutionLines(collection)}\n\n### BULK REINFORCEMENTS\n${remaining.slice(0, 20).map(c => c.card_name).join(", ")}... (+${remaining.length} more)`;
    } else {
        const formatMtg = (c: Card) => `• ${c.card_name} [${c.full_type_line || c.card_type}] CMC:${c.cmc} ×${c.quantity} id:${c.card_id}${c.oracle_text ? ` — "${String(c.oracle_text).slice(0, 60)}..."` : ""}`;
        return summary + `\n### TIER 1: STRATEGIC SIGNAL\n${tier1.map(formatMtg).join("\n") || "None"}\n\n### BULK REINFORCEMENTS\n${remaining.slice(0, 20).map(c => c.card_name).join(", ")}... (+${remaining.length} more)`;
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
