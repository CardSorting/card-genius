import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Star, Lightbulb, Trophy, Sparkles,
    Rocket, Compass, Sword, Shield, Flame, Zap, Ghost, Skull, Target, Brain, BookOpen, Mountain, LayoutDashboard
} from "lucide-react";
import { ManualBuildView } from "./ManualBuildView";
import { CollectionCard } from "@/hooks/useCollection";
import { DeckCard } from "./types";

interface BuildSelectionProps {
    game: string;
    targetSize: number;
    competitiveMode: "creative" | "max";
    setCompetitiveMode: (mode: "creative" | "max") => void;
    buildTab: string;
    setBuildTab: (tab: string) => void;
    analyzeCollection: (isBeginner?: boolean) => void;
    handleAutoBuild: (isBeginner?: boolean) => void;
    autoBuilding: boolean;
    archetypes: { id: string; name: string; desc: string; icon: any; color: string }[];
    buildDeck: (archetypeId?: string, prompt?: string, isBeginner?: boolean) => void;
    customPrompt: string;
    setCustomPrompt: (prompt: string) => void;
    ygoExtraDeckFocus: boolean;
    setYgoExtraDeckFocus: (val: boolean) => void;
    collection: CollectionCard[];
    manualDeck: DeckCard[];
    addToManualDeck: (card: any) => void;
    removeFromManualDeck: (cardId: string) => void;
    clearManualDeck: () => void;
    confirmManualDeck: () => void;
}

const MTG_BEGINNER_STRATEGIES = [
    { title: "Boros Burn", desc: "S-Tier Aggro. Efficient burn spells and prowess creatures for lightning-fast competitive wins.", prompt: "Competitive Modern Boros Burn deck with Lightning Bolt, Goblin Guide, and Monastery Swiftspear", icon: Flame, color: "text-red-500" },
    { title: "Hammer Time", desc: "Aggro-Combo. Use cheap equipment to create a massive 10/10 threat on turn 2. Simple but deadly.", prompt: "Competitive Modern Hammer Time aggro-combo deck using Colossus Hammer and Puresteel Paladin", icon: Sword, color: "text-zinc-400" },
    { title: "Green Stompy", desc: "Power Play. High-efficiency creatures and mana ramp to overwhelm opponents with raw stats.", prompt: "Competitive Modern Mono-Green Stompy deck with Pelt Collector, Aspect of Hydra, and Steel Leaf Champion", icon: Zap, color: "text-green-500" },
    { title: "Dimir Rogues", desc: "Tempo & Mill. Evasive threats and disruption that wins by draining the opponent's resources.", prompt: "Modern Dimir Rogues tempo deck focusing on evasive creatures and graveyard synergy", icon: Ghost, color: "text-blue-500" },
];

const YGO_BEGINNER_STRATEGIES = [
    { title: "Eldlich Control", desc: "Top-Tier Defense. A powerful trap-based strategy that grinds opponents down with recursion.", prompt: "Competitive Eldlich Trap Control deck focusing on golden land and eldixir synergies", icon: Shield, color: "text-yellow-500" },
    { title: "Swordsoul", desc: "Synchro Mastery. A straightforward but high-tier deck that summons powerful boss monsters with ease.", prompt: "Competitive Swordsoul Tenyi synchro deck focusing on consistent turn 1 boards", icon: Star, color: "text-cyan-500" },
    { title: "Numeron OTK", desc: "Brutal Kills. A simple strategy designed to win the duel in a single turn with massive ATK.", prompt: "Competitive Numeron OTK deck focusing on summoning Number 1-4 for a one-turn kill", icon: Target, color: "text-red-500" },
    { title: "Kashtira", desc: "Zone Lockdown. A dominant meta strategy that banishes opponent's cards and locks their field.", prompt: "Competitive Kashtira deck focusing on banishing resources and field control", icon: Skull, color: "text-purple-500" },
];

const POKEMON_BEGINNER_STRATEGIES = [
    { title: "Charizard ex Overdrive", desc: "Top Tier. Evolve quickly into Charizard ex to accelerate energy and deal massive damage.", prompt: "Competitive Charizard ex deck with Pidgeot ex for searching and Dusknoir for damage counters", icon: Flame, color: "text-red-500" },
    { title: "Raging Bolt Turbo", desc: "Aggressive. Draw cards and attach energy with Teal Mask Ogerpon to fuel Raging Bolt ex's massive attacks.", prompt: "Competitive Raging Bolt ex turbo deck with Teal Mask Ogerpon ex and Professor Sada's Vitality", icon: Zap, color: "text-yellow-400" },
    { title: "Stellar Crown Toolbox", desc: "Synergy Power. Exploit Area Zero Underdepths and Noctowl to search for any Trainer card you need.", prompt: "Competitive Stellar Tera deck using Area Zero Underdepths, Noctowl, and Terapagos ex", icon: Sparkles, color: "text-amber-400" },
    { title: "Iron Thorns Lock", desc: "Control. Shut down the opponent's abilities by just keeping Iron Thorns ex in the active spot.", prompt: "Competitive Quad Iron Thorns ex control deck focusing on ability lock and energy denial", icon: Shield, color: "text-blue-400" },
];

const ONEPIECE_BEGINNER_STRATEGIES = [
    { title: "Red Luffy Rush", desc: "Pure aggro. Slam low-cost Characters and rush your opponent down before they can set up.", prompt: "Competitive Red Luffy aggro rush deck with low-cost Characters and Leader power boost", icon: Sword, color: "text-red-500" },
    { title: "Blue Doflamingo", desc: "Control. Bounce opponent's Characters back to hand while building an unbreakable board.", prompt: "Competitive Blue Doflamingo control deck focusing on bounce effects and high-cost finishers", icon: Shield, color: "text-blue-500" },
    { title: "Green Kaido Ramp", desc: "Big plays. Accelerate DON!! to play massive Characters ahead of curve.", prompt: "Competitive Green Kaido ramp deck focusing on DON!! acceleration and high-cost boss Characters", icon: Mountain, color: "text-green-500" },
    { title: "Purple Kaido Trash", desc: "Resource loop. Use trash manipulation to recur powerful Characters and grind opponents out.", prompt: "Competitive Purple Kaido deck focusing on trash manipulation and cost reduction", icon: Skull, color: "text-purple-500" },
];

export function BuildSelection({
    game,
    targetSize,
    competitiveMode,
    setCompetitiveMode,
    buildTab,
    setBuildTab,
    analyzeCollection,
    handleAutoBuild,
    autoBuilding,
    archetypes,
    buildDeck,
    customPrompt,
    setCustomPrompt,
    ygoExtraDeckFocus,
    setYgoExtraDeckFocus,
    collection,
    manualDeck,
    addToManualDeck,
    removeFromManualDeck,
    clearManualDeck,
    confirmManualDeck,
}: BuildSelectionProps) {
    const beginnerStrategies = game === "mtg" ? MTG_BEGINNER_STRATEGIES : game === "yugioh" ? YGO_BEGINNER_STRATEGIES : game === "onepiece" ? ONEPIECE_BEGINNER_STRATEGIES : POKEMON_BEGINNER_STRATEGIES;

    return (
        <div className="mx-auto max-w-3xl space-y-4">
            {/* Compressed Header */}
            <div className="flex items-center justify-between gap-2">
                <h1 className="text-base sm:text-2xl font-bold tracking-tight">Deck Builder</h1>
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {targetSize} cards
                </span>
            </div>

            <Tabs value={buildTab} onValueChange={setBuildTab} className="w-full">
                {/* Text-only tabs on mobile */}
                <TabsList className="grid w-full grid-cols-3 h-9 sm:h-12 bg-muted/50 p-0.5 sm:p-1">
                    <TabsTrigger value="smart" className="text-[11px] sm:text-sm gap-1.5 px-1.5 sm:px-3 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                        <Rocket className="h-3.5 w-3.5 hidden sm:block" />
                        Auto
                    </TabsTrigger>
                    <TabsTrigger value="manual" className="text-[11px] sm:text-sm gap-1.5 px-1.5 sm:px-3 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                        <LayoutDashboard className="h-3.5 w-3.5 hidden sm:block" />
                        Manual
                    </TabsTrigger>
                    <TabsTrigger value="beginner" className="text-[11px] sm:text-sm gap-1.5 px-1.5 sm:px-3 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                        <Compass className="h-3.5 w-3.5 hidden sm:block" />
                        Beginner
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="smart" className="space-y-4 pt-3 sm:pt-6">
                    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 via-background to-background overflow-hidden relative">
                        <CardHeader className="p-3 sm:pb-4 sm:p-6">
                            <CardTitle className="text-base sm:text-xl flex items-center gap-2">
                                <Rocket className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                                Auto-Pilot
                            </CardTitle>
                            <CardDescription className="text-xs sm:text-base hidden sm:block">
                                One-click analysis and construction. AI will find your best strategy and build the deck for you.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-3 pt-0 sm:p-6 sm:pt-0 space-y-4">
                            {/* Inline mode selection on mobile */}
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setCompetitiveMode("creative")}
                                    className={`flex-1 flex items-center gap-2 rounded-lg border-2 p-2 sm:p-4 transition-all ${competitiveMode === "creative"
                                        ? "border-primary bg-primary/10"
                                        : "border-border bg-card/50"
                                        }`}
                                >
                                    <Lightbulb className={`h-4 w-4 shrink-0 ${competitiveMode === "creative" ? "text-primary" : "text-muted-foreground"}`} />
                                    <span className="text-xs sm:text-sm font-bold truncate">Creative</span>
                                </button>
                                <button
                                    onClick={() => setCompetitiveMode("max")}
                                    className={`flex-1 flex items-center gap-2 rounded-lg border-2 p-2 sm:p-4 transition-all ${competitiveMode === "max"
                                        ? "border-primary bg-primary/10"
                                        : "border-border bg-card/50"
                                        }`}
                                >
                                    <Trophy className={`h-4 w-4 shrink-0 ${competitiveMode === "max" ? "text-primary" : "text-muted-foreground"}`} />
                                    <span className="text-xs sm:text-sm font-bold truncate">Max Win</span>
                                </button>
                            </div>

                            <Button
                                onClick={() => handleAutoBuild(false)}
                                disabled={autoBuilding}
                                size="lg"
                                className="w-full font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all gap-2 py-4 sm:py-6 text-sm sm:text-lg"
                            >
                                {autoBuilding ? <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" /> : <Star className="h-4 w-4 sm:h-5 sm:w-5" />}
                                {autoBuilding ? "Building..." : "Auto Build"}
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="manual" className="space-y-4 pt-3 sm:pt-6">
                    <ManualBuildView
                        game={game}
                        collection={collection}
                        manualDeck={manualDeck}
                        addToManualDeck={addToManualDeck}
                        removeFromManualDeck={removeFromManualDeck}
                        clearManualDeck={clearManualDeck}
                        confirmManualDeck={confirmManualDeck}
                    />
                </TabsContent>

                <TabsContent value="beginner" className="space-y-4 pt-3 sm:pt-6">
                    <div className="rounded-xl border border-primary/10 bg-primary/5 p-3 sm:p-6">
                        <div className="flex items-center gap-2 mb-2">
                            <Compass className="h-5 w-5 text-primary" />
                            <h3 className="text-sm sm:text-lg font-bold">Beginner's Path</h3>
                        </div>
                        <p className="text-xs text-muted-foreground mb-3 sm:mb-6 leading-relaxed hidden sm:block">
                            Looking for a place to start? AI will find the most powerful, easy-to-play strategies compatible with your collection.
                        </p>
                        <Button onClick={() => analyzeCollection(true)} className="w-full gap-2 font-bold text-xs sm:text-sm" size="default">
                            <Compass className="h-4 w-4" /> Find Strategies
                        </Button>
                    </div>

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-[10px] uppercase">
                            <span className="bg-background px-2 text-muted-foreground font-semibold">Pick a Classic</span>
                        </div>
                    </div>

                    {/* Compact strategy list on mobile */}
                    <div className="space-y-2">
                        {beginnerStrategies.map((s) => (
                            <button
                                key={s.title}
                                className="w-full flex items-center gap-3 p-2.5 sm:p-4 rounded-xl border border-dashed hover:border-primary/50 transition-all text-left active:scale-[0.98] bg-card/30"
                                onClick={() => buildDeck(undefined, s.prompt, true)}
                            >
                                <div className={`p-1.5 sm:p-2 rounded-lg bg-muted shrink-0 ${s.color}`}>
                                    <s.icon className="h-4 w-4 sm:h-5 sm:w-5" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs sm:text-base font-bold truncate">{s.title}</p>
                                    <p className="text-[10px] sm:text-xs text-muted-foreground truncate hidden sm:block">{s.desc}</p>
                                </div>
                            </button>
                        ))}
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}