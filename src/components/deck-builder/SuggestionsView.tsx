import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CheckCircle2, AlertCircle, Brain, Trophy, Zap, RefreshCcw, Star, Activity, GitBranch } from "lucide-react";
import { AISuggestion } from "./types";

interface SuggestionsViewProps {
    suggestions: AISuggestion[];
    collectionCount: number;
    resetAll: () => void;
    buildDeck: (archetypeId?: string, prompt?: string, isBeginner?: boolean) => void;
}

export function SuggestionsView({
    suggestions,
    collectionCount,
    resetAll,
    buildDeck,
}: SuggestionsViewProps) {
    const confidenceIcon = (c: string) => {
        if (c === "high") return <CheckCircle2 className="h-4 w-4 text-green-500" />;
        if (c === "medium") return <AlertCircle className="h-4 w-4 text-yellow-500" />;
        return <AlertCircle className="h-4 w-4 text-muted-foreground" />;
    };

    return (
        <div className="mx-auto max-w-3xl space-y-4">
            <Button variant="ghost" size="sm" onClick={resetAll} className="gap-1 text-muted-foreground hover:text-foreground">
                <ArrowLeft className="h-4 w-4" /> Back
            </Button>

            <div className="space-y-1">
                <h2 className="text-xl font-bold tracking-tight">AI-Recommended Strategic Paths</h2>
                <p className="text-sm text-muted-foreground">
                    Phase 16 Adaptive Emergence Analysis of your {collectionCount} cards.
                </p>
            </div>

            <div className="space-y-3">
                {suggestions.map((s) => (
                    <Card
                        key={s.id}
                        className="cursor-pointer transition-all hover:border-primary/50 hover:shadow-md group"
                        onClick={() => buildDeck(s.id, s.strategy)}
                    >
                        <CardHeader className="pb-2">
                            <CardTitle className="flex items-center gap-2 text-base">
                                {confidenceIcon(s.confidence)}
                                <span className="group-hover:text-primary transition-colors">{s.name}</span>
                                <Badge variant="outline" className="text-xs ml-auto capitalize font-medium">
                                    {s.confidence} fit
                                </Badge>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                {s.strategy}
                            </p>

                            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 py-2 border-y border-muted/50">
                                {s.phase16_metrics ? (
                                    <>
                                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-tight">
                                            <Star className="h-3 w-3 text-purple-500" />
                                            <span>Emergent Power:</span>
                                            <span className="text-purple-600">{s.phase16_metrics.emergent_power_score}/10</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-tight">
                                            <Activity className="h-3 w-3 text-green-500" />
                                            <span>Coverage:</span>
                                            <span className="text-green-600">{s.phase16_metrics.scenario_coverage}/10</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-tight">
                                            <GitBranch className="h-3 w-3 text-blue-500" />
                                            <span>Bulk Efficiency:</span>
                                            <span className="text-blue-600">{s.phase16_metrics.bulk_integration_efficiency}/10</span>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        {s.complexity_rating !== undefined && (
                                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-tight">
                                                <Brain className="h-3 w-3" />
                                                <span>Complexity:</span>
                                                <span className={s.complexity_rating <= 3 ? "text-green-500" : s.complexity_rating <= 6 ? "text-yellow-500" : "text-red-500"}>
                                                    {s.complexity_rating}/10
                                                </span>
                                            </div>
                                        )}
                                        {s.winnability_rating !== undefined && (
                                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-tight">
                                                <Trophy className="h-3 w-3 text-primary" />
                                                <span>Winnability:</span>
                                                <span className="text-primary">
                                                    {s.winnability_rating}/10
                                                </span>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>

                            <div className="flex flex-wrap gap-1">
                                {s.key_cards.slice(0, 3).map((k) => (
                                    <Badge key={k} variant="secondary" className="text-[9px] sm:text-[10px] font-semibold tracking-wider uppercase bg-muted/50 px-1.5 py-0">
                                        {k}
                                    </Badge>
                                ))}
                                {s.key_cards.length > 3 && (
                                    <Badge variant="outline" className="text-[9px] px-1.5 py-0">
                                        +{s.key_cards.length - 3}
                                    </Badge>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
