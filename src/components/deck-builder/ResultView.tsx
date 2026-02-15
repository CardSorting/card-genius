import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    ArrowLeft, Wand2, Layers, Sparkles, Star, Brain, CheckCircle2,
    AlertCircle, RefreshCw, Loader2
} from "lucide-react";
import { DeckResult, getTypeGroup, groupOrder, barColors, DeckCard } from "./types";
import { RefineOptionsDialog } from "@/components/RefineOptionsDialog";

interface ResultViewProps {
    result: DeckResult;
    targetSize: number;
    building: boolean;
    isRefineDialogOpen: boolean;
    setIsRefineDialogOpen: (open: boolean) => void;
    resetAll: () => void;
    exportDeck: () => void;
    saveDeck: () => void;
    refineDeck: (feedback: string) => void;
}

export function ResultView({
    result,
    targetSize,
    building,
    isRefineDialogOpen,
    setIsRefineDialogOpen,
    resetAll,
    exportDeck,
    saveDeck,
    refineDeck,
}: ResultViewProps) {
    const groupedCards = useMemo(() => {
        const groups: Record<string, DeckCard[]> = {};
        for (const card of result.cards) {
            const group = getTypeGroup(card.card_type);
            if (!groups[group]) groups[group] = [];
            groups[group].push(card);
        }
        for (const g of Object.keys(groups)) {
            groups[g].sort((a, b) => a.card_name.localeCompare(b.card_name));
        }
        return groups;
    }, [result]);

    return (
        <div className="mx-auto max-w-3xl space-y-4">
            <Button variant="ghost" size="sm" onClick={resetAll} className="gap-1 text-muted-foreground hover:text-foreground">
                <ArrowLeft className="h-4 w-4" /> Back
            </Button>

            <Card className="overflow-hidden border-2 border-primary/20 shadow-xl">
                <CardHeader className="bg-gradient-to-br from-primary/5 via-transparent to-transparent pb-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                                {result.name}
                            </CardTitle>
                            <CardDescription className="flex items-center gap-2 mt-2">
                                <Badge variant="secondary" className="font-semibold">{result.archetype}</Badge>
                                <span className="text-sm font-medium text-muted-foreground">{result.total_cards}/{targetSize} cards</span>
                            </CardDescription>
                        </div>
                        <Button size="sm" variant="outline" className="gap-2 h-9 px-4 rounded-full border-primary/30 hover:bg-primary/5 hover:border-primary/50" onClick={exportDeck}>
                            <Wand2 className="h-4 w-4" /> Export List
                        </Button>
                    </div>
                </CardHeader>

                <CardContent className="space-y-8 pt-0">
                    {/* Visual Distribution */}
                    <div className="space-y-3 p-4 rounded-xl bg-muted/30 border border-muted-foreground/5 mb-6">
                        <div className="flex items-center justify-between mb-1">
                            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                                <Layers className="h-3.5 w-3.5" /> Type Balance
                            </p>
                            <div className="px-2 py-0.5 rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                                {Math.round((result.total_cards / targetSize) * 100)}% COMPLETE
                            </div>
                        </div>
                        <div className="flex h-4 rounded-full overflow-hidden border border-background/50 shadow-inner">
                            {groupOrder.filter(g => groupedCards[g]).map((g, i) => {
                                const count = groupedCards[g].reduce((s, c) => s + c.quantity, 0);
                                const width = (count / result.total_cards) * 100;
                                return (
                                    <div
                                        key={g}
                                        className={`${barColors[i % barColors.length]} relative group transition-all duration-500 ease-out hover:opacity-90`}
                                        style={{ width: `${width}%` }}
                                        title={`${g}: ${count}`}
                                    >
                                        {width > 8 && (
                                            <span className="absolute inset-0 flex items-center justify-center text-[8px] font-bold text-white drop-shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                                                {count}
                                            </span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-2 text-[10px] font-medium text-muted-foreground pt-1">
                            {groupOrder.filter(g => groupedCards[g]).map((g, i) => {
                                const count = groupedCards[g].reduce((s, c) => s + c.quantity, 0);
                                return (
                                    <span key={g} className="flex items-center gap-1.5 hover:text-foreground transition-colors cursor-default">
                                        <span className={`inline-block h-2 w-2 rounded-full ring-1 ring-inset ring-black/5 ${barColors[i % barColors.length]}`} />
                                        {g} <span className="text-foreground/60">({count})</span>
                                    </span>
                                );
                            })}
                        </div>
                    </div>

                    {/* Strategic Analysis Grid */}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="rounded-xl border border-primary/10 bg-gradient-to-br from-primary/5 to-transparent p-5 space-y-4">
                            <div className="flex items-center gap-2">
                                <div className="p-2 rounded-lg bg-primary/10 text-primary">
                                    <Sparkles className="h-4 w-4" />
                                </div>
                                <h3 className="font-bold text-sm tracking-tight text-primary">Signature Play</h3>
                            </div>
                            {result.signature_play ? (
                                <div className="space-y-3">
                                    <div className="space-y-1">
                                        <p className="text-sm font-semibold">{result.signature_play.title}</p>
                                        <p className="text-xs text-muted-foreground leading-relaxed italic">"{result.signature_play.description}"</p>
                                    </div>
                                    <div className="space-y-2 border-l-2 border-primary/20 pl-4 py-1">
                                        {result.signature_play.sequence.map((step, i) => (
                                            <div key={i} className="flex gap-2 text-xs">
                                                <span className="text-primary/50 font-mono font-bold">{i + 1}</span>
                                                <span className="text-foreground/80">{step}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <p className="text-xs text-muted-foreground italic">AI analysis in progress...</p>
                            )}
                        </div>

                        <div className="rounded-xl border border-amber-500/10 bg-gradient-to-br from-amber-500/5 to-transparent p-5 space-y-4">
                            <div className="flex items-center gap-2">
                                <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600">
                                    <Star className="h-4 w-4" />
                                </div>
                                <h3 className="font-bold text-sm tracking-tight text-amber-600">Hidden Gem</h3>
                            </div>
                            {result.hidden_gem ? (
                                <div className="space-y-2">
                                    <Badge variant="outline" className="bg-amber-500/10 border-amber-500/30 text-amber-700 hover:bg-amber-500/20">
                                        {result.hidden_gem.card_name}
                                    </Badge>
                                    <p className="text-xs text-muted-foreground leading-relaxed">
                                        {result.hidden_gem.reason}
                                    </p>
                                </div>
                            ) : (
                                <p className="text-xs text-muted-foreground italic">Scanning for tech pieces...</p>
                            )}
                        </div>
                    </div>

                    {result.strategy_notes && (
                        <div className="rounded-xl bg-muted/40 p-5 border border-muted-foreground/10">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 mb-3 flex items-center gap-2">
                                <Brain className="h-3.5 w-3.5" /> Grandmaster Strategy
                            </p>
                            <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-line font-medium italic">
                                {result.strategy_notes.split('\n')[0]}
                            </p>
                            <div className="mt-4 grid grid-cols-1 gap-4">
                                {result.strategy_notes.split('\n').slice(1).map((note, idx) => (
                                    note.trim() && (
                                        <div key={idx} className="flex gap-3 text-xs">
                                            <span className="shrink-0 text-primary">•</span>
                                            <span className="text-muted-foreground leading-normal">{note.trim()}</span>
                                        </div>
                                    )
                                ))}
                            </div>
                        </div>
                    )}

                    {/* List Groups */}
                    <div className="space-y-8">
                        {groupOrder.filter(g => groupedCards[g]).map((group) => (
                            <div key={group} className="space-y-4">
                                <div className="flex items-center gap-2 group">
                                    <h3 className="text-sm font-bold uppercase tracking-widest text-foreground flex items-center gap-2">
                                        {group}
                                        <span className="text-xs font-normal text-muted-foreground bg-muted px-2 py-0.5 rounded-full ring-1 ring-inset ring-foreground/5">
                                            {groupedCards[group].reduce((s, c) => s + c.quantity, 0)}
                                        </span>
                                    </h3>
                                    <div className="h-[1px] flex-1 bg-gradient-to-r from-muted/50 via-muted to-transparent" />
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {groupedCards[group].map((c, i) => (
                                        <div key={i} className="flex items-center gap-4 group/card rounded-xl border border-border/50 bg-card p-2.5 transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 active:scale-[0.98]">
                                            <div className="relative shrink-0">
                                                {c.card_image_url ? (
                                                    <img src={c.card_image_url} alt={c.card_name} className="h-16 w-12 rounded-lg object-cover shadow-md transition-transform group-hover/card:scale-105" />
                                                ) : (
                                                    <div className="h-16 w-12 rounded-lg bg-muted flex items-center justify-center shadow-inner"><Layers className="h-5 w-5 text-muted-foreground/50" /></div>
                                                )}
                                                <div className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-lg ring-2 ring-background">
                                                    {c.quantity}
                                                </div>
                                            </div>
                                            <div className="flex-1 min-w-0 pr-2">
                                                <p className="text-sm font-bold truncate group-hover/card:text-primary transition-colors">{c.card_name}</p>
                                                <p className="text-[10px] font-medium text-muted-foreground/80 mt-0.5 flex items-center gap-1.5 uppercase tracking-tighter">
                                                    <span className="inline-block h-1 w-1 rounded-full bg-muted-foreground/40" />
                                                    {c.card_type}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    {result.total_cards < targetSize && (
                        <div className="flex items-center gap-3 p-4 rounded-xl bg-destructive/5 border border-destructive/10">
                            <AlertCircle className="h-5 w-5 text-destructive shrink-0" />
                            <div>
                                <p className="text-xs font-bold text-destructive">Incomplete List detected</p>
                                <p className="text-xs text-destructive/80 font-medium">{targetSize - result.total_cards} empty slots — your collection lacks enough cards for a valid {targetSize}-card build.</p>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            <div className="flex flex-wrap gap-3 justify-center pt-4">
                <Button onClick={saveDeck} size="lg" className="rounded-full px-8 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all font-bold">
                    <CheckCircle2 className="mr-2 h-5 w-5" /> Save Final Choice
                </Button>
                <Button onClick={() => setIsRefineDialogOpen(true)} variant="outline" size="lg" className="rounded-full px-8 border-primary/30 hover:bg-primary/5 font-bold transition-all" disabled={building}>
                    {building ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <RefreshCw className="mr-2 h-5 w-5 border-primary" />} Refine Strategy
                </Button>
                <Button variant="ghost" onClick={resetAll} size="lg" className="rounded-full text-muted-foreground hover:text-foreground">
                    Try a different path
                </Button>
            </div>

            <RefineOptionsDialog
                open={isRefineDialogOpen}
                onOpenChange={setIsRefineDialogOpen}
                onRefine={refineDeck}
                isLoading={building}
            />
        </div>
    );
}
