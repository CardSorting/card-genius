import { LucideIcon, Flame, Droplets, Zap, Leaf, Brain, Circle, Sword, Shield, Scale, Sparkles, Mountain, Wind, BookOpen, Users, Skull, Sun, Target } from "lucide-react";

export interface Archetype {
    id: string;
    name: string;
    desc: string;
    icon: LucideIcon;
    color: string;
}

export const pokemonArchetypes: Archetype[] = [
    { id: "fire-aggro", name: "Fire Aggro", desc: "Fast damage with Fire-type attackers", icon: Flame, color: "text-red-500" },
    { id: "water-control", name: "Water Control", desc: "Defensive Water-type strategy", icon: Droplets, color: "text-blue-500" },
    { id: "electric-rush", name: "Electric Rush", desc: "Speed-based Electric-type deck", icon: Zap, color: "text-yellow-500" },
    { id: "grass-stall", name: "Grass Stall", desc: "Healing and tanking with Grass types", icon: Leaf, color: "text-green-500" },
    { id: "psychic-combo", name: "Psychic Combo", desc: "Ability-based Psychic-type synergy", icon: Brain, color: "text-purple-500" },
    { id: "colorless-balanced", name: "Colorless Balanced", desc: "Flexible multi-type build", icon: Circle, color: "text-muted-foreground" },
    { id: "dragon-power", name: "Dragon Power", desc: "Heavy hitters with multi-energy acceleration", icon: Flame, color: "text-orange-500" },
    { id: "dark-disruption", name: "Dark Disruption", desc: "Hand disruption and prize denial", icon: Skull, color: "text-zinc-400" },
    { id: "metal-tank", name: "Metal Tank", desc: "Damage reduction and inevitable pressure", icon: Shield, color: "text-slate-400" },
];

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

export const mtgFormats = [
    { id: "standard", label: "Standard (60 cards)" },
    { id: "modern", label: "Modern (60 cards)" },
    { id: "commander", label: "Commander (100 cards)" },
];

export type DeckCard = {
    card_id: string;
    card_name: string;
    card_image_url: string;
    card_type: string;
    quantity: number;
    energy_type?: string;
    mana_cost?: string;
    color_identity?: string[];
    cmc?: number;
    rarity?: string;
    oracle_text?: string;
    atk?: number;
    def?: number;
    level?: number;
    attribute?: string;
    card_race?: string;
};

export type StrategicAnalysis = {
    signature_play: { title: string; description: string; sequence: string[] };
    hidden_gem: { card_name: string; reason: string };
};

export type DeckResult = {
    name: string;
    archetype: string;
    strategy_notes: string;
    cards: DeckCard[];
    total_cards: number;
} & Partial<StrategicAnalysis>;

export type AISuggestion = {
    id: string;
    name: string;
    strategy: string;
    confidence: string;
    key_cards: string[];
} & Partial<StrategicAnalysis>;

export function getTypeGroup(cardType: string): string {
    const t = cardType?.toLowerCase() || "";
    if (t.includes("monster") || t.includes("creature") || t.includes("pokémon") || t.includes("pokemon")) return "Monsters / Creatures";
    if (t.includes("spell") || t.includes("sorcery") || t.includes("instant") || t.includes("trainer")) return "Spells / Trainers";
    if (t.includes("trap")) return "Traps";
    if (t.includes("enchantment") || t.includes("artifact") || t.includes("planeswalker")) return "Other Permanents";
    if (t.includes("energy") || t.includes("land")) return "Energy / Lands";
    return "Other";
}

export const groupOrder = ["Monsters / Creatures", "Spells / Trainers", "Traps", "Other Permanents", "Energy / Lands", "Other"];
export const barColors = ["bg-red-500", "bg-blue-500", "bg-amber-500", "bg-purple-500", "bg-green-500", "bg-muted"];
