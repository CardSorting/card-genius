import { LucideIcon, Flame, Droplets, Zap, Leaf, Brain, Circle, Sword, Shield, Scale, Sparkles, Mountain, Wind, BookOpen, Users, Skull, Sun, Target } from "lucide-react";

export interface Archetype {
    id: string;
    name: string;
    desc: string;
    icon: LucideIcon;
    color: string;
}


export const mtgArchetypes: Archetype[] = [
    { id: "aggro", name: "Aggro", desc: "Low-curve creatures, burn spells, fast wins", icon: Sword, color: "text-red-500" },
    { id: "control", name: "Control", desc: "Counterspells, board wipes, card advantage", icon: Shield, color: "text-blue-500" },
    { id: "midrange", name: "Midrange", desc: "Value creatures, removal, flexible curve", icon: Scale, color: "text-green-500" },
    { id: "combo", name: "Combo", desc: "Key card synergies, tutors, win conditions", icon: Sparkles, color: "text-purple-500" },
    { id: "ramp", name: "Ramp", desc: "Mana acceleration into big threats", icon: Mountain, color: "text-emerald-500" },
    { id: "tempo", name: "Tempo", desc: "Cheap threats with counterspell backup", icon: Wind, color: "text-cyan-500" },
    { id: "mill", name: "Mill", desc: "Deck opponent out with library destruction", icon: BookOpen, color: "text-indigo-500" },
    { id: "tokens", name: "Tokens", desc: "Go wide with token generators and anthems", icon: Users, color: "text-amber-500" },
];

export const ygoArchetypes: Archetype[] = [
    { id: "beatdown", name: "Beatdown", desc: "High-ATK monsters, aggressive summoning", icon: Sword, color: "text-red-500" },
    { id: "control", name: "Control", desc: "Floodgates, traps, and disruption", icon: Shield, color: "text-blue-500" },
    { id: "combo", name: "Combo", desc: "Chain summons and multi-card combos", icon: Sparkles, color: "text-purple-500" },
    { id: "stall-burn", name: "Stall / Burn", desc: "Defensive play with effect damage", icon: Flame, color: "text-orange-500" },
    { id: "dark", name: "DARK Focus", desc: "DARK-attribute synergy and graveyard recursion", icon: Skull, color: "text-zinc-400" },
    { id: "light", name: "LIGHT Focus", desc: "LIGHT-attribute synergy and protection", icon: Sun, color: "text-yellow-500" },
    { id: "tribal", name: "Tribal", desc: "Same Race/type monsters with tribal support", icon: Users, color: "text-teal-500" },
    { id: "exodia", name: "Exodia", desc: "Draw and stall to assemble all 5 pieces", icon: Target, color: "text-amber-500" },
    { id: "mill", name: "Mill / Deck-out", desc: "Force opponent to deck out", icon: BookOpen, color: "text-indigo-500" },
];

export const pokemonArchetypes: Archetype[] = [
    { id: "charizard-ex", name: "Charizard ex Engine", desc: "Fast setup with Pidgeot ex and high-HP Dark Tera Charizard ex", icon: Flame, color: "text-red-500" },
    { id: "stellar-toolbox", name: "Stellar Tera", desc: "Use Stellar Crown Noctowl and Area Zero to power up Stellar Tera Pokémon", icon: Sparkles, color: "text-amber-400" },
    { id: "raging-bolt", name: "Raging Bolt Turbo", desc: "Discard basic energy for massive damage, powered by Teal Mask Ogerpon", icon: Zap, color: "text-yellow-400" },
    { id: "dragapult-ex", name: "Dragapult Spread", desc: "Phantom Dive to deal massive damage and spread damage counters", icon: Brain, color: "text-purple-500" },
    { id: "gardevoir-ex", name: "Gardevoir ex", desc: "Psychic Embrace energy acceleration paired with Drifloon or Munkidori", icon: Sparkles, color: "text-pink-400" },
    { id: "iron-thorns", name: "Quad Thorns Lock", desc: "Use Iron Thorns ex to turn off all Rule Box abilities and control the game", icon: Shield, color: "text-blue-400" },
    { id: "lugia-vstar", name: "Lugia Archeops", desc: "Summon Archeops to attach Special Energy rapidly to powerful attackers", icon: Wind, color: "text-zinc-400" },
    { id: "lost-box", name: "Lost Zone Box", desc: "Use Comfey and Colress to hit Lost Zone thresholds for powerful effects", icon: Target, color: "text-purple-400" },
];

export const onepieceArchetypes: Archetype[] = [
    { id: "luffy-aggro", name: "Luffy Aggro", desc: "Rush down with low-cost Characters and DON!! acceleration", icon: Sword, color: "text-red-500" },
    { id: "law-control", name: "Law Control", desc: "Bounce and remove threats while building a board advantage", icon: Shield, color: "text-blue-500" },
    { id: "katakuri-midrange", name: "Katakuri Midrange", desc: "Predict and manipulate the top of your deck for consistent plays", icon: Brain, color: "text-purple-500" },
    { id: "whitebeard-rush", name: "Whitebeard Rush", desc: "Sacrifice life to power up devastating high-cost attackers", icon: Flame, color: "text-red-400" },
    { id: "doflamingo-control", name: "Doflamingo Control", desc: "Lock down the board with removal Events and powerful blockers", icon: Shield, color: "text-green-500" },
    { id: "enel-trigger", name: "Enel Trigger", desc: "Abuse trigger effects and life manipulation for card advantage", icon: Zap, color: "text-yellow-500" },
    { id: "kaido-ramp", name: "Kaido Ramp", desc: "Ramp DON!! aggressively to slam high-cost Characters early", icon: Mountain, color: "text-zinc-400" },
    { id: "nami-draw", name: "Nami Draw Engine", desc: "Out-resource opponents with massive card draw and low-cost plays", icon: BookOpen, color: "text-amber-500" },
];


export type DeckZone = 'main' | 'side' | 'extra';

export type DeckCard = {
    card_id: string;
    card_name: string;
    card_image_url: string;
    card_type: string;
    quantity: number;
    role_annotation?: string;
    deck_zone?: DeckZone; // For YGO: main, side, or extra deck
    // MTG specific
    mana_cost?: string;
    color_identity?: string[];
    cmc?: number;
    oracle_text?: string;
    power?: string;
    toughness?: string;
    // Yu-Gi-Oh! specific
    atk?: number;
    def?: number;
    level?: number;
    attribute?: string;
    card_race?: string;
    // Pokémon specific
    hp?: string;
    energy_type?: string;
    // General
    rarity?: string;
    expansion?: string;
    set_name?: string;
    collector_number?: string;
};

export type StrategicAnalysis = {
    signature_play: { title: string; description: string; sequence: string[] };
    hidden_gem: { card_name: string; reason: string };
    rogue_strategy_summary?: string;
    robustness_assessment?: string;
};

export type DeckResult = {
    name: string;
    archetype: string;
    strategy_notes: string;
    cards: DeckCard[];
    total_cards: number;
    complexity_rating?: number;
    winnability_rating?: number;
    momentum_score?: number;
    swing_window_score?: number;
    phase16_metrics?: {
        emergent_power_score: number;
        scenario_coverage: number;
        bulk_integration_efficiency: number;
        chain_length_viability: number;
    };
} & Partial<StrategicAnalysis>;

export type AISuggestion = {
    id: string;
    name: string;
    strategy: string;
    confidence: string;
    key_cards: string[];
    complexity_rating?: number;
    winnability_rating?: number;
    momentum_score?: number;
    swing_window_score?: number;
    phase16_metrics?: {
        emergent_power_score: number;
        scenario_coverage: number;
        bulk_integration_efficiency: number;
        chain_length_viability: number;
    };
} & Partial<StrategicAnalysis>;

export function getTypeGroup(cardType: string, game?: string): string {
    const t = cardType?.toLowerCase() || "";


    if (game === "mtg") {
        if (t.includes("creature")) return "Creatures";
        if (t.includes("land")) return "Lands";
        if (t.includes("planeswalker")) return "Planeswalkers";
        if (t.includes("enchantment")) return "Enchantments";
        if (t.includes("artifact")) return "Artifacts";
        if (t.includes("instant") || t.includes("sorcery")) return "Spells";
        return "Other";
    }

    if (game === "yugioh") {
        if (t.includes("fusion") || t.includes("synchro") || t.includes("xyz") || t.includes("link")) return "Extra Deck";
        if (t.includes("monster")) return "Monsters";
        if (t.includes("spell")) return "Spells";
        if (t.includes("trap")) return "Traps";
        return "Other";
    }

    if (game === "pokemon") {
        if (t.includes("pokémon") || t.includes("pokemon")) return "Pokémon";
        if (t.includes("trainer") || t.includes("supporter") || t.includes("item") || t.includes("stadium") || t.includes("tool")) return "Trainers";
        if (t.includes("energy")) return "Energy";
        return "Other";
    }

    if (game === "onepiece") {
        if (t.includes("leader")) return "Leader";
        if (t.includes("character")) return "Characters";
        if (t.includes("event")) return "Events";
        if (t.includes("stage")) return "Stages";
        if (t.includes("don")) return "DON!!";
        return "Other";
    }

    return "Other";
}

export const groupOrder = [
    // MTG
    "Creatures", "Planeswalkers", "Spells", "Artifacts", "Enchantments", "Lands",
    // Yu-Gi-Oh!
    "Extra Deck", "Monsters", "Spells", "Traps",
    // Pokémon
    "Pokémon", "Trainers", "Energy",
    // One Piece
    "Leader", "Characters", "Events", "Stages", "DON!!",
    // Fallback
    "Other"
];
export const barColors = ["bg-red-500", "bg-blue-500", "bg-amber-500", "bg-purple-500", "bg-green-500", "bg-muted"];
