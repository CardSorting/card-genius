import { LucideIcon, Flame, Droplets, Zap, Leaf, Brain, Circle, Sword, Shield, Scale, Sparkles, Mountain, Wind, BookOpen, Users, Skull, Sun, Target } from "lucide-react";

export interface Archetype {
    id: string;
    name: string;
    desc: string;
    icon: LucideIcon;
    color: string;
}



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



export type DeckZone = 'main' | 'side' | 'extra';

export type DeckCard = {
    card_id: string;
    card_name: string;
    card_image_url: string;
    card_type: string;
    quantity: number;
    role_annotation?: string;
    deck_zone?: DeckZone; // For YGO: main, side, or extra deck
    // Yu-Gi-Oh! specific
    atk?: number;
    def?: number;
    level?: number;
    attribute?: string;
    card_race?: string;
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

export function getTypeGroup(cardType: string): string {
    const t = cardType?.toLowerCase() || "";

    if (t.includes("fusion") || t.includes("synchro") || t.includes("xyz") || t.includes("link")) return "Extra Deck";
    if (t.includes("monster")) return "Monsters";
    if (t.includes("spell")) return "Spells";
    if (t.includes("trap")) return "Traps";
    
    return "Other";
}

export const groupOrder = [
    "Extra Deck", "Monsters", "Spells", "Traps", "Other"
];
export const barColors = ["bg-red-500", "bg-blue-500", "bg-amber-500", "bg-purple-500", "bg-green-500", "bg-muted"];
