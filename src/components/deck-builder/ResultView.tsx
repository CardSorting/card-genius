import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    ArrowLeft, Wand2, Layers, Sparkles, Star, Brain, CheckCircle2,
    AlertCircle, RefreshCw, Loader2, Zap, RefreshCcw, Clipboard, ShoppingCart, Share, ExternalLink, ShieldAlert, Activity, GitBranch, FileText, FileDown
} from "lucide-react";
import { DeckResult, getTypeGroup, groupOrder, barColors, DeckCard } from "./types";
import { RefineOptionsDialog } from "@/components/RefineOptionsDialog";
import { KDEExportDialog } from "./KDEExportDialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ResultViewProps {
    result: DeckResult;
    game: string;
    targetSize: number;
    building: boolean;
    isRefineDialogOpen: boolean;
    setIsRefineDialogOpen: (open: boolean) => void;
    resetAll: () => void;
    exportDeck: () => void;
    exportDeckAsShopify: () => void;
    exportDeckAsWooCommerce: () => void;
    exportDeckAsEbay: () => void;
    exportDeckAsTCGplayer: () => void;
    exportDeckAsCardmarket: () => void;
    exportDeckAsTournament: () => void;
    exportDeckAsKDEPDF: () => void;
    saveDeck: () => void;
    refineDeck: (feedback: string) => void;
    isCommander?: boolean;
}

export function ResultView({
    result,
    game,
    targetSize,
    building,
    isRefineDialogOpen,
    setIsRefineDialogOpen,
    resetAll,
    exportDeck,
    exportDeckAsShopify,
    exportDeckAsWooCommerce,
    exportDeckAsEbay,
    exportDeckAsTCGplayer,
    exportDeckAsCardmarket,
    exportDeckAsTournament,
    exportDeckAsKDEPDF,
    saveDeck,
    refineDeck,
    isCommander,
}: ResultViewProps) {
    const [kdeDialogOpen, setKdeDialogOpen] = useState(false);
    const totalCards = useMemo(() => result.cards.reduce((acc, c) => acc + c.quantity, 0), [result.cards]);

    const isSingleton = useMemo(() => {
        if (!isCommander) return true;
        const basics = ["plains", "island", "swamp", "mountain", "forest", "snow-covered plains", "snow-covered island", "snow-covered swamp", "snow-covered mountain", "snow-covered forest"];
        return result.cards.every(c => {
            if (basics.includes(c.card_name.toLowerCase())) return true;
            return c.quantity === 1;
        });
    }, [result.cards, isCommander]);

    const stats = useMemo(() => {
        if (game === "mtg") {
            const curve: Record<number, number> = {};
            result.cards.forEach(c => {
                if (c.cmc !== undefined) {
                    const cmc = Math.min(c.cmc, 7);
                    curve[cmc] = (curve[cmc] || 0) + c.quantity;
                }
            });
            return { type: "curve", data: curve };
        }
        if (game === "yugioh") {
            const power: Record<string, number> = { "0-1000": 0, "1001-2000": 0, "2001-3000": 0, "3000+": 0 };
            result.cards.forEach(c => {
                if (c.atk !== undefined) {
                    if (c.atk <= 1000) power["0-1000"] += c.quantity;
                    else if (c.atk <= 2000) power["1001-2000"] += c.quantity;
                    else if (c.atk <= 3000) power["2001-3000"] += c.quantity;
                    else power["3000+"] += c.quantity;
                }
            });
            return { type: "power", data: power };
        }
        return null;
    }, [result.cards, game]);

    const groupedCards = useMemo(() => {
        const groups: Record<string, DeckCard[]> = {};
        for (const card of result.cards) {
            const group = getTypeGroup(card.card_type, game);
            if (!groups[group]) groups[group] = [];
            groups[group].push(card);
        }
        for (const g of Object.keys(groups)) {
            groups[g].sort((a, b) => {
                if (game === "mtg") {
                    // Sort by CMC, then Name
                    if (a.cmc !== b.cmc) return (a.cmc || 0) - (b.cmc || 0);
                }
                if (game === "yugioh") {
                    // Sort by Level (desc), then ATK (desc), then Name
                    if (a.level !== b.level) return (b.level || 0) - (a.level || 0);
                    if (a.atk !== b.atk) return (b.atk || 0) - (a.atk || 0);
                }
                return a.card_name.localeCompare(b.card_name);
            });
        }
        return groups;
    }, [result, game]);

    // Calculate dominant identity color
    const identityColor = useMemo(() => {
        const counts: Record<string, number> = {};
        result.cards.forEach(c => {
            if (game === "mtg") {
                c.color_identity?.forEach(color => {
                    counts[color] = (counts[color] || 0) + c.quantity;
                });
            } else if (game === "yugioh") {
                if (c.attribute) counts[c.attribute] = (counts[c.attribute] || 0) + c.quantity;
            }
        });
        const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
        const id = top ? top[0].toLowerCase() : "";

        if (game === "mtg") {
            if (id === "w") return "border-yellow-200/50 from-yellow-100/20";
            if (id === "u") return "border-blue-500/50 from-blue-500/10";
            if (id === "b") return "border-zinc-800/50 from-zinc-900/10";
            if (id === "r") return "border-red-500/50 from-red-500/10";
            if (id === "g") return "border-green-500/50 from-green-500/10";
        }
        if (game === "yugioh") {
            if (id === "dark") return "border-purple-900/50 from-purple-900/10";
            if (id === "light") return "border-yellow-200/50 from-yellow-100/10";
            if (id === "earth") return "border-amber-700/50 from-amber-700/10";
            if (id === "water") return "border-blue-500/50 from-blue-500/10";
            if (id === "fire") return "border-red-500/50 from-red-500/10";
            if (id === "wind") return "border-green-400/50 from-green-400/10";
        }

        return "border-primary/20 from-primary/5";
    }, [result.cards, game]);

    return (
        <div className="mx-auto max-w-3xl space-y-4">
            <Button variant="ghost" size="sm" onClick={resetAll} className="gap-1 text-muted-foreground hover:text-foreground">
                <ArrowLeft className="h-4 w-4" /> Back
            </Button>

            <Card className={`overflow-hidden border-2 shadow-xl ${identityColor.split(" ")[0]}`}>
                <CardHeader className={`pb-6 bg-gradient-to-br to-transparent ${identityColor.split(" ")[1] || "from-primary/5"}`}>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                                {result.name}
                            </CardTitle>
                            <CardDescription className="flex items-center gap-2 mt-2">
                                <Badge variant="secondary" className="font-semibold">{result.archetype}</Badge>
                                <span className="text-sm font-medium text-muted-foreground">{totalCards}/{targetSize} cards</span>
                            </CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                            {/* KDE PDF primary button for Yu-Gi-Oh */}
                            {game === 'yugioh' && (
                                <Button
                                    size="sm"
                                    className="gap-2 h-9 px-4 rounded-full bg-orange-500 hover:bg-orange-600 text-white shadow-sm transition-all hover:scale-105"
                                    onClick={() => setKdeDialogOpen(true)}
                                >
                                    <FileDown className="h-4 w-4" /> KDE PDF
                                </Button>
                            )}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button size="sm" variant="outline" className="gap-2 h-9 px-4 rounded-full border-primary/30 hover:bg-primary/5 hover:border-primary/50 shadow-sm transition-all hover:scale-105">
                                        <Share className="h-4 w-4" /> Export
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56">
                                    <DropdownMenuLabel>Export Options</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={exportDeck} className="gap-2">
                                        <Clipboard className="h-4 w-4" /> Copy to Clipboard
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={exportDeckAsTournament} className="gap-2 font-bold text-primary">
                                        <FileText className="h-4 w-4" /> Format for Tournament (.csv)
                                    </DropdownMenuItem>
                                    {game === 'yugioh' && (
                                        <DropdownMenuItem onClick={() => setKdeDialogOpen(true)} className="gap-2 font-bold text-orange-500">
                                            <FileDown className="h-4 w-4" /> Export to KDE PDF
                                        </DropdownMenuItem>
                                    )}
                                    <DropdownMenuSeparator />
                                    <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-muted-foreground">Marketplace CSV</DropdownMenuLabel>
                                    <DropdownMenuItem onClick={exportDeckAsShopify} className="gap-2">
                                        <ShoppingCart className="h-4 w-4" /> Shopify CSV
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={exportDeckAsWooCommerce} className="gap-2">
                                        <ExternalLink className="h-4 w-4" /> WooCommerce CSV
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={exportDeckAsEbay} className="gap-2">
                                        <Zap className="h-4 w-4" /> eBay CSV
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={exportDeckAsTCGplayer} className="gap-2">
                                        <Layers className="h-4 w-4" /> TCGplayer CSV
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={exportDeckAsCardmarket} className="gap-2">
                                        <ShoppingCart className="h-4 w-4" /> Cardmarket CSV
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="space-y-8 pt-0">
                    {/* Dashboard Stats */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Card className="bg-card/50 border-primary/10 overflow-hidden">
                            <CardHeader className="py-3 px-4 flex flex-row items-center justify-between space-y-0">
                                <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground italic">
                                    {game === "mtg" ? "Mana Curve" : "Combat Distribution"}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="px-4 pb-4">
                                <div className="flex items-end justify-between h-24 gap-1 pt-2">
                                    {stats?.type === "curve" && Object.entries(stats.data).map(([cmc, count]) => (
                                        <div key={cmc} className="flex-1 flex flex-col items-center gap-1">
                                            <div
                                                className="w-full bg-primary/20 rounded-t-sm transition-all hover:bg-primary/40 group relative"
                                                style={{ height: `${(count as number / 10) * 100}%` }}
                                            >
                                                <div className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-popover text-popover-foreground text-[10px] px-1.5 py-0.5 rounded shadow-sm whitespace-nowrap z-10">
                                                    {count as number} cards
                                                </div>
                                            </div>
                                            <span className="text-[9px] font-bold text-muted-foreground">{cmc === "7" ? "7+" : cmc}</span>
                                        </div>
                                    ))}
                                    {stats?.type === "power" && Object.entries(stats.data).map(([range, count]) => (
                                        <div key={range} className="flex-1 flex flex-col items-center gap-1">
                                            <div
                                                className="w-full bg-orange-500/20 rounded-t-sm transition-all hover:bg-orange-500/40 group relative"
                                                style={{ height: `${(count as number / 15) * 100}%` }}
                                            >
                                                <div className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-popover text-popover-foreground text-[10px] px-1.5 py-0.5 rounded shadow-sm whitespace-nowrap z-10">
                                                    {count as number} cards
                                                </div>
                                            </div>
                                            <span className="text-[7px] font-bold text-muted-foreground text-center leading-none">{range}</span>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-card/50 border-primary/10 overflow-hidden">
                            <CardHeader className="py-3 px-4">
                                <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground italic">Emergent Power Metrics</CardTitle>
                            </CardHeader>
                            <CardContent className="px-4 pb-4">
                                <div className="space-y-2">
                                    {result.phase16_metrics ? (
                                        <>
                                            <div className="flex justify-between items-center text-sm">
                                                <span className="text-muted-foreground flex items-center gap-1">Emergent Power <Star className="h-3 w-3 text-purple-500" /></span>
                                                <span className="font-bold text-purple-600 bg-purple-500/10 px-1.5 py-0.5 rounded text-[10px]">
                                                    {result.phase16_metrics.emergent_power_score}/10
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center text-sm">
                                                <span className="text-muted-foreground flex items-center gap-1">Scenario Coverage <Activity className="h-3 w-3 text-green-500" /></span>
                                                <span className="font-bold text-green-600 bg-green-500/10 px-1.5 py-0.5 rounded text-[10px]">
                                                    {result.phase16_metrics.scenario_coverage}/10
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center text-sm">
                                                <span className="text-muted-foreground flex items-center gap-1">Bulk Integration <GitBranch className="h-3 w-3 text-blue-500" /></span>
                                                <span className="font-bold text-blue-600 bg-blue-500/10 px-1.5 py-0.5 rounded text-[10px]">
                                                    {result.phase16_metrics.bulk_integration_efficiency}/10
                                                </span>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="flex justify-between items-center text-sm">
                                                <span className="text-muted-foreground">Deck Name</span>
                                                <span className="font-bold text-primary truncate max-w-[150px]">{result.name}</span>
                                            </div>
                                            <div className="flex justify-between items-center text-sm">
                                                <span className="text-muted-foreground">Main Deck</span>
                                                <span className="font-mono bg-muted px-1.5 py-0.5 rounded text-xs">
                                                    {totalCards} / {targetSize}
                                                </span>
                                            </div>
                                        </>
                                    )}
                                    {result.complexity_rating !== undefined && (
                                        <div className="flex justify-between items-center text-sm">
                                            <span className="text-muted-foreground">Complexity</span>
                                            <span className={`font-bold px-1.5 py-0.5 rounded text-[10px] ${result.complexity_rating <= 3 ? "bg-green-500/10 text-green-600" :
                                                result.complexity_rating <= 6 ? "bg-yellow-500/10 text-yellow-600" :
                                                    "bg-red-500/10 text-red-600"
                                                }`}>
                                                {result.complexity_rating}/10
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {result.rogue_strategy_summary && (
                        <div className="rounded-xl border border-purple-500/20 bg-purple-500/5 p-5 space-y-3">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-purple-600 flex items-center gap-2">
                                <Sparkles className="h-3.5 w-3.5" /> Rogue Strategy Summary
                            </p>
                            <p className="text-xs leading-relaxed text-foreground/90 italic">
                                {result.rogue_strategy_summary}
                            </p>
                        </div>
                    )}

                    {result.robustness_assessment && (
                        <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-5 space-y-3">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-blue-600 flex items-center gap-2">
                                <ShieldAlert className="h-3.5 w-3.5" /> Logical Robustness Assessment
                            </p>
                            <p className="text-xs leading-relaxed text-foreground/90">
                                {result.robustness_assessment}
                            </p>
                        </div>
                    )}

                    {/* Visual Distribution */}
                    <div className="space-y-3 p-4 rounded-xl bg-muted/30 border border-muted-foreground/5 mb-6">
                        <div className="flex items-center justify-between mb-1">
                            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground/70 flex items-center gap-1.5">
                                <Layers className="h-3.5 w-3.5" /> Type Balance
                            </p>
                            <div className="px-2 py-0.5 rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                                {Math.round((totalCards / targetSize) * 100)}% COMPLETE
                            </div>
                        </div>
                        <div className="flex h-4 rounded-full overflow-hidden border border-background/50 shadow-inner">
                            {groupOrder.filter(g => groupedCards[g]).map((g, i) => {
                                const count = groupedCards[g].reduce((s, c) => s + c.quantity, 0);
                                const width = (count / totalCards) * 100;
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
                                <Brain className="h-3.5 w-3.5" /> Strategic Architecture
                            </p>
                            <p className="text-sm leading-relaxed text-foreground/90 whitespace-pre-line font-medium">
                                {result.strategy_notes}
                            </p>
                        </div>
                    )}

                    {/* List Groups */}
                    <div className="space-y-8">
                        {groupOrder.filter(g => groupedCards[g]).map((group) => (
                            <div key={group} className="space-y-4">
                                <div className="flex items-center gap-2 group">
                                    <h3 className={`text-sm font-bold uppercase tracking-widest flex items-center gap-2 ${group === "Extra Deck" ? "text-orange-500" : "text-foreground"}`}>
                                        {group === "Extra Deck" && <Layers className="h-3.5 w-3.5" />}
                                        {group}
                                        <span className={`text-xs font-normal bg-muted px-2 py-0.5 rounded-full ring-1 ring-inset ring-foreground/5 ${group === "Extra Deck" ? "text-orange-600 bg-orange-50" : "text-muted-foreground"}`}>
                                            {groupedCards[group].reduce((s, c) => s + c.quantity, 0)}
                                        </span>
                                    </h3>
                                    <div className="h-[1px] flex-1 bg-gradient-to-r from-muted/50 via-muted to-transparent" />
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {groupedCards[group].map((c, i) => (
                                        <div key={i} className="flex flex-col gap-2 rounded-xl border border-border/50 bg-card p-2.5 transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 active:scale-[0.98]">
                                            <div className="flex items-center gap-4 group/card">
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
                                                    <p className="text-[10px] font-medium text-muted-foreground/80 mt-0.5 flex flex-wrap items-center gap-1.5 uppercase tracking-tighter">
                                                        <span className="inline-block h-1 w-1 rounded-full bg-muted-foreground/40" />
                                                        {c.card_type}
                                                        {game === "mtg" && c.mana_cost && (
                                                            <>
                                                                <span className="text-primary/70 font-bold ml-1">{c.mana_cost}</span>
                                                                {c.power !== undefined && c.toughness !== undefined && (
                                                                    <span className="text-foreground/60 font-medium ml-1 bg-muted px-1 rounded text-[9px]">
                                                                        {c.power}/{c.toughness}
                                                                    </span>
                                                                )}
                                                            </>
                                                        )}
                                                        {game === "yugioh" && (c.atk !== undefined || c.def !== undefined) && (
                                                            <span className="text-orange-500/70 font-bold ml-1 flex items-center gap-1">
                                                                {c.attribute && (
                                                                    <span className="uppercase text-[8px] bg-foreground/10 px-1 rounded tracking-wide text-foreground/70">
                                                                        {c.attribute}
                                                                    </span>
                                                                )}
                                                                {c.atk}/{c.def}
                                                                {c.level && (
                                                                    <span className="text-amber-600 ml-1">
                                                                        • {c.card_type.toLowerCase().includes("xyz") ? "RANK" : "LVL"} {c.level}
                                                                    </span>
                                                                )}
                                                            </span>
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                            {c.role_annotation && (
                                                <div className="mt-1 px-2 py-1 rounded bg-muted/50 border-l-2 border-primary/30">
                                                    <p className="text-[9px] text-muted-foreground leading-tight italic">
                                                        {c.role_annotation}
                                                    </p>
                                                </div>
                                            )}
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
                                <p className="text-xs text-destructive/80 font-medium">{targetSize - totalCards} empty slots — your collection lacks enough cards for a valid {targetSize}-card build.</p>
                            </div>
                        </div>
                    )}

                    {isCommander && !isSingleton && (
                        <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
                            <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
                            <div>
                                <p className="text-xs font-bold text-amber-600">Commander Rule Violation</p>
                                <p className="text-xs text-amber-700/80 font-medium">Commander decks must be singleton (only 1 copy of each non-basic land card). Please refine the list.</p>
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

            {game === 'yugioh' && (
                <KDEExportDialog
                    open={kdeDialogOpen}
                    onOpenChange={setKdeDialogOpen}
                    cards={result.cards}
                    deckName={result.name}
                />
            )}
        </div >
    );
}
