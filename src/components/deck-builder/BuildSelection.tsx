import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Star, Layers, Wand2, Lightbulb, Trophy, Sparkles,
    Rocket
} from "lucide-react";
import { Archetype, mtgFormats } from "./types";
import { MtgOptions, PokemonOptions, YgoOptions } from "./GameOptions";

interface BuildSelectionProps {
    game: string;
    targetSize: number;
    competitiveMode: "creative" | "max";
    setCompetitiveMode: (mode: "creative" | "max") => void;
    mtgFormat: string;
    setMtgFormat: (format: string) => void;
    buildTab: string;
    setBuildTab: (tab: string) => void;
    analyzeCollection: () => void;
    handleAutoBuild: () => void;
    autoBuilding: boolean;
    archetypes: Archetype[];
    buildDeck: (archetypeId?: string, prompt?: string) => void;
    customPrompt: string;
    setCustomPrompt: (prompt: string) => void;
    pokemonEnergyRatio: number;
    setPokemonEnergyRatio: (val: number) => void;
    ygoExtraDeckFocus: boolean;
    setYgoExtraDeckFocus: (val: boolean) => void;
}

export function BuildSelection({
    game,
    targetSize,
    competitiveMode,
    setCompetitiveMode,
    mtgFormat,
    setMtgFormat,
    buildTab,
    setBuildTab,
    analyzeCollection,
    handleAutoBuild,
    autoBuilding,
    archetypes,
    buildDeck,
    customPrompt,
    setCustomPrompt,
    pokemonEnergyRatio,
    setPokemonEnergyRatio,
    ygoExtraDeckFocus,
    setYgoExtraDeckFocus,
}: BuildSelectionProps) {
    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-bold tracking-tight">Deck Builder</h1>
                <p className="text-sm text-muted-foreground leading-relaxed">
                    Build a legal {targetSize}-card deck from your collection.
                    {game === "yugioh" && " (40–60 Main Deck + 15 Extra Deck)"}
                    {game === "pokemon" && " (Standard / Expanded formats supported)"}
                    {game === "mtg" && " (Commander, Standard, or Modern)"}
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
                        onClick={handleAutoBuild}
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
                {game === "mtg" && (
                    <MtgOptions mtgFormat={mtgFormat} setMtgFormat={setMtgFormat} />
                )}
                {game === "pokemon" && (
                    <PokemonOptions energyRatio={pokemonEnergyRatio} setEnergyRatio={setPokemonEnergyRatio} />
                )}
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
                    <TabsTrigger value="freestyle" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                        <Wand2 className="h-4 w-4" />
                        <span className="hidden sm:inline">Freestyle</span>
                        <span className="sm:hidden text-[10px]">Custom</span>
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="smart" className="space-y-4 pt-4">
                    <div className="rounded-xl border border-primary/10 bg-primary/5 p-4">
                        <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                            AI will deeply scan your collection and present three distinct strategies that offer your highest win rates.
                        </p>
                        <Button onClick={analyzeCollection} className="w-full gap-2 font-bold" size="lg" variant="default">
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

                <TabsContent value="freestyle" className="space-y-4 pt-4">
                    <div className="rounded-xl border border-muted p-4 bg-muted/10">
                        <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                            Describe your dream strategy in natural language.
                        </p>
                        <div className="flex flex-col gap-3">
                            <Input
                                placeholder={
                                    game === "yugioh" ? 'e.g. "Dragon toolbox with rank 7 Xyz focus"' :
                                        game === "mtg" ? 'e.g. "Izzet spellslinger with Young Pyromancer"' :
                                            'e.g. "Charizard VMAX turbo with Welder engine"'
                                }
                                value={customPrompt}
                                onChange={(e) => setCustomPrompt(e.target.value)}
                                className="bg-background border-muted-foreground/20 focus:border-primary"
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" && customPrompt.trim()) buildDeck(undefined, customPrompt.trim());
                                }}
                            />
                            <Button
                                onClick={() => buildDeck(undefined, customPrompt.trim())}
                                disabled={!customPrompt.trim()}
                                className="w-full gap-2 font-bold"
                                size="lg"
                            >
                                <Wand2 className="h-4 w-4" /> Build from Custom Prompt
                            </Button>
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
