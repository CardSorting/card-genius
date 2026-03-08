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
    // Manual Build Props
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
        <div className="mx-auto max-w-3xl space-y-6">
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-bold tracking-tight">Deck Builder</h1>
                <p className="text-sm text-muted-foreground leading-relaxed">
                    Build a legal {targetSize}-card deck from your collection.
                    {game === "yugioh" && " (40–60 Main Deck + 15 Extra Deck)"}
                    {game === "mtg" && " (Modern Format - 60 Cards)"}
                    {game === "pokemon" && " (Standard - 60 Cards)"}
                    {game === "onepiece" && " (1 Leader + 50 Main Deck)"}
                </p>
            </div>

            <Tabs value={buildTab} onValueChange={setBuildTab} className="w-full">
                <TabsList className="grid w-full grid-cols-3 h-12 bg-muted/50 p-1">
                    <TabsTrigger value="smart" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                        <Rocket className="h-4 w-4" />
                        <span>Auto-Pilot</span>
                    </TabsTrigger>
                    <TabsTrigger value="manual" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                        <LayoutDashboard className="h-4 w-4" />
                        <span>Manual Build</span>
                    </TabsTrigger>
                    <TabsTrigger value="beginner" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                        <Compass className="h-4 w-4" />
                        <span>Beginner</span>
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="smart" className="space-y-6 pt-6">
                    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 via-background to-background overflow-hidden relative">
                        <CardHeader className="pb-4">
                            <CardTitle className="text-xl flex items-center gap-2">
                                <Rocket className="h-6 w-6 text-primary" />
                                Auto-Pilot
                            </CardTitle>
                            <CardDescription className="text-base">
                                One-click analysis and construction. AI will find your best strategy and build the deck for you.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <button
                                    onClick={() => setCompetitiveMode("creative")}
                                    className={`relative flex flex-col items-start text-left gap-2 rounded-xl border-2 p-4 transition-all ${competitiveMode === "creative"
                                        ? "border-primary bg-primary/10 shadow-lg shadow-primary/10"
                                        : "border-border bg-card/50 hover:border-muted-foreground/30"
                                        }`}
                                >
                                    <div className="flex items-center gap-2">
                                        <Lightbulb className={`h-5 w-5 ${competitiveMode === "creative" ? "text-primary" : "text-muted-foreground"}`} />
                                        <span className="font-bold">Creative Wins</span>
                                    </div>
                                    <span className="text-xs text-muted-foreground leading-snug">
                                        Synergy-focused builds with unexpected tech choices & hidden gems
                                    </span>
                                    {competitiveMode === "creative" && (
                                        <Badge className="absolute top-2 right-2 text-[10px]">Active</Badge>
                                    )}
                                </button>
                                <button
                                    onClick={() => setCompetitiveMode("max")}
                                    className={`relative flex flex-col items-start text-left gap-2 rounded-xl border-2 p-4 transition-all ${competitiveMode === "max"
                                        ? "border-primary bg-primary/10 shadow-lg shadow-primary/10"
                                        : "border-border bg-card/50 hover:border-muted-foreground/30"
                                        }`}
                                >
                                    <div className="flex items-center gap-2">
                                        <Trophy className={`h-5 w-5 ${competitiveMode === "max" ? "text-primary" : "text-muted-foreground"}`} />
                                        <span className="font-bold">Max Win Rate</span>
                                    </div>
                                    <span className="text-xs text-muted-foreground leading-snug">
                                        Pure meta-optimized ratios, staples & proven tournament strategies
                                    </span>
                                    {competitiveMode === "max" && (
                                        <Badge className="absolute top-2 right-2 text-[10px]">Active</Badge>
                                    )}
                                </button>
                            </div>

                            <Button
                                onClick={() => handleAutoBuild(false)}
                                disabled={autoBuilding}
                                size="lg"
                                className="w-full font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all gap-2 py-6 text-lg"
                            >
                                {autoBuilding ? <Sparkles className="h-5 w-5 animate-spin" /> : <Star className="h-5 w-5" />}
                                {autoBuilding ? "Auto-Pilot Engaged..." : "Auto Build Full Deck"}
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="manual" className="space-y-6 pt-6">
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

                <TabsContent value="beginner" className="space-y-6 pt-6">
                    <div className="rounded-xl border border-primary/10 bg-primary/5 p-6">
                        <div className="flex items-center gap-3 mb-2">
                            <Compass className="h-6 w-6 text-primary" />
                            <h3 className="text-lg font-bold">Beginner's Path</h3>
                        </div>
                        <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                            Looking for a place to start? AI will find the most powerful, easy-to-play strategies compatible with your collection.
                        </p>
                        <Button onClick={() => analyzeCollection(true)} className="w-full gap-2 font-bold" size="lg" variant="default">
                            <Compass className="h-4 w-4" /> Find Beginner Strategies for My Collection
                        </Button>
                    </div>

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-muted-foreground font-semibold">Or Pick a Classic Strategy</span>
                        </div>
                    </div>

                    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                        {beginnerStrategies.map((s) => (
                            <Card
                                key={s.title}
                                className="cursor-pointer transition-all hover:border-primary/50 hover:shadow-md group active:scale-[0.98] border-dashed"
                                onClick={() => buildDeck(undefined, s.prompt, true)}
                            >
                                <CardHeader className="p-4 space-y-1">
                                    <div className="flex items-center gap-3">
                                        <div className={`p-2 rounded-lg bg-muted ${s.color} group-hover:scale-110 transition-transform`}>
                                            <s.icon className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <CardTitle className="text-base">{s.title}</CardTitle>
                                            <CardDescription className="text-xs mt-1 leading-relaxed">
                                                {s.desc}
                                            </CardDescription>
                                        </div>
                                    </div>
                                </CardHeader>
                            </Card>
                        ))}
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
