import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";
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
                <h2 className="text-xl font-bold tracking-tight">AI-Recommended Builds</h2>
                <p className="text-sm text-muted-foreground">
                    Based on analysis of your {collectionCount} cards. Click to build.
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
                        <CardContent className="space-y-3">
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                {s.strategy}
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                                {s.key_cards.map((k) => (
                                    <Badge key={k} variant="secondary" className="text-[10px] font-semibold tracking-wider uppercase bg-muted/50">
                                        {k}
                                    </Badge>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
