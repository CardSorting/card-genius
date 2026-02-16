import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Star, Layers, Wand2, Lightbulb, Trophy, Sparkles,
    Rocket, Compass, Sword, Shield, Flame, Zap, Ghost, Scroll, Skull, Users, Target
} from "lucide-react";
import { Archetype } from "./types";
import { YgoOptions } from "./GameOptions";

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
    archetypes: Archetype[];
    buildDeck: (archetypeId?: string, prompt?: string, isBeginner?: boolean) => void;
    customPrompt: string;
    setCustomPrompt: (prompt: string) => void;
    ygoExtraDeckFocus: boolean;
    setYgoExtraDeckFocus: (val: boolean) => void;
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
}: BuildSelectionProps) {
    const beginnerStrategies = game === "mtg" ? MTG_BEGINNER_STRATEGIES : YGO_BEGINNER_STRATEGIES;

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-bold tracking-tight">Deck Builder</h1>
                <p className="text-sm text-muted-foreground leading-relaxed">
                    Build a legal {targetSize}-card deck from your collection.
                    {game === "yugioh" && " (40–60 Main Deck + 15 Extra Deck)"}
                    {game === "mtg" && " (Modern Format - 60 Cards)"}
                </p>
            </div>

            {/* Auto Build CTA */}
            <Card className="border-primary/20 bg-gradient-to-r from-primary/10 via-background to-background overflow-hidden relative group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                    <Rocket className="h-16 w-16 text-primary" />
                </div>
                <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                        <Rocket className="h-5 w-5 text-primary animate-pulse" />
                        Auto-Pilot
                    </CardTitle>
                    <CardDescription>
                        One-click analysis and construction. AI will find your best strategy and build the deck for you.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Button
                        onClick={() => handleAutoBuild(buildTab === "beginner")}
                        disabled={autoBuilding}
                        size="lg"
                        className="w-full sm:w-auto font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all gap-2"
                    >
                        {autoBuilding ? <Sparkles className="h-4 w-4 animate-spin" /> : <Star className="h-4 w-4" />}
                        {autoBuilding ? "Auto-Pilot Engaged..." : "Auto Build Full Deck"}
                    </Button>
                </CardContent>
            </Card>

            {/* Competitive Mode Toggle */}
            <div className="grid grid-cols-2 gap-3">
                <button
                    onClick={() => setCompetitiveMode("creative")}
                    className={`relative flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all ${competitiveMode === "creative"
                        ? "border-primary bg-primary/10 shadow-lg shadow-primary/10"
                        : "border-border bg-card/50 hover:border-muted-foreground/30"
                        }`}
                >
                    <Lightbulb className={`h-6 w-6 ${competitiveMode === "creative" ? "text-primary" : "text-muted-foreground"}`} />
                    <span className="text-sm font-semibold">Creative Wins</span>
                    <span className="text-[10px] text-muted-foreground text-center leading-tight">
                        Synergy-focused builds with unexpected tech choices & hidden gems
                    </span>
                    {competitiveMode === "creative" && (
                        <Badge className="absolute -top-2 -right-2 text-[10px]">Active</Badge>
                    )}
                </button>
                <button
                    onClick={() => setCompetitiveMode("max")}
                    className={`relative flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all ${competitiveMode === "max"
                        ? "border-primary bg-primary/10 shadow-lg shadow-primary/10"
                        : "border-border bg-card/50 hover:border-muted-foreground/30"
                        }`}
                >
                    <Trophy className={`h-6 w-6 ${competitiveMode === "max" ? "text-primary" : "text-muted-foreground"}`} />
                    <span className="text-sm font-semibold">Max Win Rate</span>
                    <span className="text-[10px] text-muted-foreground text-center leading-tight">
                        Pure meta-optimized ratios, staples & proven tournament strategies
                    </span>
                    {competitiveMode === "max" && (
                        <Badge className="absolute -top-2 -right-2 text-[10px]">Active</Badge>
                    )}
                </button>
            </div>

            {/* Game-Specific Advanced Options */}
            <div className="space-y-4">
                {game === "yugioh" && (
                    <YgoOptions focusExtraDeck={ygoExtraDeckFocus} setFocusExtraDeck={setYgoExtraDeckFocus} />
                )}
            </div>

            <Tabs value={buildTab} onValueChange={setBuildTab}>
                <TabsList className="grid w-full grid-cols-3 h-12 bg-muted/50 p-1">
                    <TabsTrigger value="smart" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                        <Star className="h-4 w-4" />
                        <span className="hidden sm:inline">Smart Suggest</span>
                        <span className="sm:hidden text-[10px]">AI</span>
                    </TabsTrigger>
                    <TabsTrigger value="archetypes" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                        <Layers className="h-4 w-4" />
                        <span className="hidden sm:inline">Archetypes</span>
                        <span className="sm:hidden text-[10px]">Themes</span>
                    </TabsTrigger>
                    <TabsTrigger value="beginner" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                        <Compass className="h-4 w-4" />
                        <span className="hidden sm:inline">Beginner Friendly</span>
                        <span className="sm:hidden text-[10px]">Easy</span>
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="smart" className="space-y-4 pt-4">
                    <div className="rounded-xl border border-primary/10 bg-primary/5 p-4">
                        <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                            AI will deeply scan your collection and present three distinct strategies that offer your highest win rates.
                        </p>
                        <Button onClick={() => analyzeCollection()} className="w-full gap-2 font-bold" size="lg" variant="default">
                            <Star className="h-4 w-4" /> Analyze Collection for Suggestions
                        </Button>
                    </div>
                </TabsContent>

                <TabsContent value="archetypes" className="pt-4">
                    <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                        {archetypes.map((a) => (
                            <Card
                                key={a.id}
                                className="cursor-pointer transition-all hover:border-primary/50 hover:shadow-md group active:scale-[0.98]"
                                onClick={() => buildDeck(a.id)}
                            >
                                <CardHeader className="pb-2 space-y-1">
                                    <CardTitle className="flex items-center gap-2 text-base">
                                        <a.icon className={`h-5 w-5 ${a.color} transition-transform group-hover:scale-110`} />
                                        {a.name}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <CardDescription className="text-xs leading-relaxed">
                                        {a.desc}
                                    </CardDescription>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>

                <TabsContent value="beginner" className="space-y-4 pt-4">
                    <div className="rounded-xl border border-primary/10 bg-primary/5 p-4 mb-4">
                        <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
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
                            <span className="bg-background px-2 text-muted-foreground">Or Pick a Classic Strategy</span>
                        </div>
                    </div>

                    <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 mt-4">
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
