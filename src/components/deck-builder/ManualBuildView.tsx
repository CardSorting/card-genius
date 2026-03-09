import React, { useState, useMemo, useCallback } from "react";
import { Search, Plus, Minus, Trash2, CheckCircle2, Filter, X, Layers, PackageOpen, ScanLine, Globe, Library, ChevronDown, ChevronUp, ArrowRightLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getTypeGroup, groupOrder, barColors, DeckCard, DeckZone } from "./types";
import { CollectionCard } from "@/hooks/useCollection";
import { ApiCardSearch } from "./ApiCardSearch";
import { cn } from "@/lib/utils";

interface ManualBuildViewProps {
    game: string;
    collection: CollectionCard[];
    manualDeck: DeckCard[];
    addToManualDeck: (card: any) => void;
    removeFromManualDeck: (cardId: string) => void;
    clearManualDeck: () => void;
    confirmManualDeck: () => void;
    toggleCardZone?: (cardId: string) => void;
}

export function ManualBuildView({
    game,
    collection,
    manualDeck,
    addToManualDeck,
    removeFromManualDeck,
    clearManualDeck,
    confirmManualDeck,
    toggleCardZone,
}: ManualBuildViewProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedRarity, setSelectedRarity] = useState<string>("all");
    const [selectedSet, setSelectedSet] = useState<string>("all");
    const [selectedType, setSelectedType] = useState<string>("all");
    const [sortBy, setSortBy] = useState<"name" | "price" | "rarity">("name");
    const [showFilters, setShowFilters] = useState(false);
    const [showDeckList, setShowDeckList] = useState(true);
    const [cardSource, setCardSource] = useState<"collection" | "api">(collection.length > 0 ? "collection" : "api");

    const rarities = useMemo(() => {
        const set = new Set(collection?.map(c => c.rarity).filter(Boolean));
        return ["all", ...Array.from(set)];
    }, [collection]);

    const sets = useMemo(() => {
        const set = new Set(collection?.map(c => c.card_set).filter(Boolean));
        return ["all", ...Array.from(set)];
    }, [collection]);

    const types = useMemo(() => {
        const set = new Set(collection?.map(c => c.card_type).filter(Boolean));
        return ["all", ...Array.from(set)];
    }, [collection]);

    const filteredCollection = useMemo(() => {
        if (!collection) return [];
        let filtered = collection.filter(c => {
            const matchesSearch = c.card_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                c.card_type?.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesRarity = selectedRarity === "all" || c.rarity === selectedRarity;
            const matchesSet = selectedSet === "all" || c.card_set === selectedSet;
            const matchesType = selectedType === "all" || c.card_type === selectedType;
            return matchesSearch && matchesRarity && matchesSet && matchesType;
        });

        filtered = [...filtered].sort((a, b) => {
            if (sortBy === "name") return a.card_name.localeCompare(b.card_name);
            if (sortBy === "price") return (b.market_price || 0) - (a.market_price || 0);
            if (sortBy === "rarity") return (a.rarity || "").localeCompare(b.rarity || "");
            return 0;
        });

        return filtered.slice(0, 100);
    }, [collection, searchQuery, selectedRarity, selectedSet, selectedType, sortBy]);

    const deckByGroup = useMemo(() => {
        const groups: Record<string, DeckCard[]> = {};
        // For YGO: separate side deck cards into their own group
        manualDeck.forEach(card => {
            if (game === 'yugioh' && card.deck_zone === 'side') {
                if (!groups['Side Deck']) groups['Side Deck'] = [];
                groups['Side Deck'].push(card);
            } else {
                const group = getTypeGroup(card.card_type || "", game);
                if (!groups[group]) groups[group] = [];
                groups[group].push(card);
            }
        });
        return groups;
    }, [manualDeck, game]);

    const totalCount = manualDeck.reduce((s, c) => s + c.quantity, 0);
    const totalPrice = manualDeck.reduce((s, c) => s + ((c as any).market_price || 0) * c.quantity, 0);

    const stats = useMemo(() => {
        const groups = Object.keys(deckByGroup);
        return groups.map((group, i) => ({
            name: group,
            count: deckByGroup[group].reduce((s, c) => s + c.quantity, 0),
            color: barColors[i % barColors.length]
        }));
    }, [deckByGroup]);

    const maxCopies = game === "yugioh" ? 3 : 4;
    const canAddCard = (cardId: string) => {
        const count = manualDeck.find(c => c.card_id === cardId)?.quantity || 0;
        return count < maxCopies;
    };

    const hasFiltersActive = selectedRarity !== "all" || selectedSet !== "all" || selectedType !== "all" || searchQuery !== "";

    const clearFilters = () => {
        setSearchQuery("");
        setSelectedRarity("all");
        setSelectedSet("all");
        setSelectedType("all");
    };

    const targetDeckSize = game === "yugioh" ? 40 : game === "onepiece" ? 50 : 60;
    const mainDeckCount = game === "yugioh"
        ? manualDeck.filter(c => getTypeGroup(c.card_type || "", "yugioh") !== "Extra Deck").reduce((s, c) => s + c.quantity, 0)
        : totalCount;

    return (
        <div className="flex flex-col gap-3 sm:gap-4 lg:grid lg:grid-cols-4 lg:gap-6">
            {/* Left panel: Card Source Toggle + Search/Results */}
            <div className="lg:col-span-3 flex flex-col gap-2 sm:gap-3">
                {/* Source toggle */}
                <div className="flex gap-1.5 glass-panel p-1 rounded-lg">
                    <button
                        onClick={() => setCardSource("collection")}
                        className={cn(
                            "flex-1 flex items-center justify-center gap-1.5 rounded-md py-1.5 text-[11px] sm:text-xs font-bold transition-all",
                            cardSource === "collection"
                                ? "bg-primary text-primary-foreground shadow-sm"
                                : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <Library className="h-3.5 w-3.5" />
                        My Collection
                        {collection.length > 0 && (
                            <Badge variant="secondary" className="text-[9px] h-4 px-1 ml-0.5">{collection.length}</Badge>
                        )}
                    </button>
                    <button
                        onClick={() => setCardSource("api")}
                        className={cn(
                            "flex-1 flex items-center justify-center gap-1.5 rounded-md py-1.5 text-[11px] sm:text-xs font-bold transition-all",
                            cardSource === "api"
                                ? "bg-primary text-primary-foreground shadow-sm"
                                : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <Globe className="h-3.5 w-3.5" />
                        Search All Cards
                    </button>
                </div>

                {cardSource === "api" ? (
                    <ApiCardSearch
                        game={game}
                        manualDeck={manualDeck}
                        addToManualDeck={addToManualDeck}
                    />
                ) : (
                <>
                {/* Compact search bar */}
                <div className="flex items-center gap-2 glass-panel p-2 sm:p-4 rounded-xl">
                    <Search className="h-4 w-4 text-muted-foreground shrink-0" />
                    <Input
                        placeholder="Search..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-transparent border-none focus-visible:ring-0 text-sm sm:text-lg p-0 h-8"
                    />
                    <select
                        className="bg-transparent text-[10px] sm:text-xs font-bold outline-none h-6 sm:h-8"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                    >
                        <option value="name">A-Z</option>
                        <option value="price">$</option>
                        <option value="rarity">Rare</option>
                    </select>
                    <Button
                        variant={showFilters ? "secondary" : "ghost"}
                        size="icon"
                        className="h-7 w-7 sm:h-8 sm:w-8 shrink-0"
                        onClick={() => setShowFilters(!showFilters)}
                    >
                        <Filter className="h-3.5 w-3.5" />
                    </Button>
                    <Badge variant="outline" className="text-[10px] sm:text-xs min-w-[50px] justify-center">
                        {filteredCollection.length}
                    </Badge>
                </div>

                {/* Collapsible filters */}
                {showFilters && (
                    <div className="glass-panel p-2 sm:p-3 rounded-xl grid grid-cols-3 sm:grid-cols-4 gap-2 animate-in fade-in slide-in-from-top-2">
                        <select
                            className="w-full bg-background/50 border border-border rounded-lg text-[10px] sm:text-xs p-1.5 sm:p-2 outline-none"
                            value={selectedType}
                            onChange={(e) => setSelectedType(e.target.value)}
                        >
                            {types.map(t => <option key={t} value={t}>{t === "all" ? "Type" : t.slice(0, 10)}</option>)}
                        </select>
                        <select
                            className="w-full bg-background/50 border border-border rounded-lg text-[10px] sm:text-xs p-1.5 sm:p-2 outline-none"
                            value={selectedRarity}
                            onChange={(e) => setSelectedRarity(e.target.value)}
                        >
                            {rarities.map(r => <option key={r} value={r}>{r === "all" ? "Rarity" : r.slice(0, 8)}</option>)}
                        </select>
                        <select
                            className="w-full bg-background/50 border border-border rounded-lg text-[10px] sm:text-xs p-1.5 sm:p-2 outline-none"
                            value={selectedSet}
                            onChange={(e) => setSelectedSet(e.target.value)}
                        >
                            {sets.map(s => <option key={s} value={s}>{s === "all" ? "Set" : s.slice(0, 12)}</option>)}
                        </select>
                        <Button
                            variant="ghost"
                            size="sm"
                            disabled={!hasFiltersActive}
                            onClick={clearFilters}
                            className="h-7 sm:h-9 text-[10px] gap-1"
                        >
                            <X className="h-3 w-3" /> Clear
                        </Button>
                    </div>
                )}

                {/* Card grid */}
                <div className="rounded-xl glass-panel p-2 sm:p-4">
                    {filteredCollection.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 px-4 text-center space-y-4">
                            {collection.length === 0 ? (
                                <>
                                    <div className="p-4 rounded-full bg-muted/30">
                                        <PackageOpen className="h-10 w-10 text-muted-foreground" />
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-sm font-bold">No cards yet</p>
                                        <p className="text-xs text-muted-foreground">Switch to "Search All Cards" or scan some cards first</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button size="sm" variant="default" className="gap-2" onClick={() => setCardSource("api")}>
                                            <Globe className="h-4 w-4" />
                                            Search Cards
                                        </Button>
                                        <Button asChild size="sm" variant="outline" className="gap-2">
                                            <Link to="/dashboard/scanner">
                                                <ScanLine className="h-4 w-4" />
                                                Scan
                                            </Link>
                                        </Button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="p-4 rounded-full bg-muted/30">
                                        <Search className="h-10 w-10 text-muted-foreground" />
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-sm font-bold">No matches</p>
                                        <p className="text-xs text-muted-foreground">Try adjusting your filters</p>
                                    </div>
                                    <Button size="sm" variant="ghost" onClick={clearFilters} className="gap-2">
                                        <X className="h-3 w-3" />
                                        Clear Filters
                                    </Button>
                                </>
                            )}
                        </div>
                    ) : (
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-4">
                            {filteredCollection.map((card) => {
                                const isMaxed = !canAddCard(card.card_id);
                                const inDeckCount = manualDeck.find(c => c.card_id === card.card_id)?.quantity || 0;

                                return (
                                    <Card
                                        key={card.card_id}
                                        className={cn(
                                            "overflow-hidden group hover:border-primary/50 transition-all bg-card/50",
                                            isMaxed ? "opacity-60 cursor-not-allowed" : "cursor-pointer active:scale-95"
                                        )}
                                        onClick={() => !isMaxed && addToManualDeck(card)}
                                    >
                                        <div className="aspect-[2.5/3.5] relative overflow-hidden">
                                            <img
                                                src={card.card_image_url || "/placeholder.svg"}
                                                alt={card.card_name}
                                                className="object-cover w-full h-full"
                                            />
                                            {inDeckCount > 0 && (
                                                <Badge className="absolute top-1 right-1 text-[10px] px-1.5 py-0 h-5" variant="default">
                                                    {inDeckCount}x
                                                </Badge>
                                            )}
                                            {card.market_price && (
                                                <div className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-black/70 text-[8px] sm:text-[10px] font-mono font-bold text-green-400">
                                                    ${card.market_price.toFixed(0)}
                                                </div>
                                            )}
                                        </div>
                                        <CardContent className="p-1.5 sm:p-2">
                                            <p className="text-[8px] sm:text-[10px] font-bold truncate">{card.card_name}</p>
                                        </CardContent>
                                    </Card>
                                );
                            })}
                        </div>
                    )}
                </div>
                </>
                )}
            </div>

            {/* Inline Deck List (mobile) + Sidebar (desktop) */}
            <div className="lg:col-span-1 flex flex-col gap-3">
                {/* Collapsible deck header — visible on all sizes */}
                <div
                    className="glass-panel rounded-xl p-3 sm:p-4 cursor-pointer select-none"
                    onClick={() => setShowDeckList(!showDeckList)}
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Layers className="h-5 w-5 text-primary" />
                            <h3 className="font-bold text-sm sm:text-base">Your Deck</h3>
                        </div>
                        <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="text-sm sm:text-lg px-2 font-mono">
                                {totalCount}
                                <span className="text-muted-foreground font-normal ml-0.5">/ {targetDeckSize}</span>
                            </Badge>
                            {totalPrice > 0 && (
                                <span className="text-[10px] font-mono text-green-400 font-bold">
                                    ${totalPrice.toFixed(2)}
                                </span>
                            )}
                            {showDeckList ? (
                                <ChevronUp className="h-4 w-4 text-muted-foreground lg:hidden" />
                            ) : (
                                <ChevronDown className="h-4 w-4 text-muted-foreground lg:hidden" />
                            )}
                        </div>
                    </div>

                    {/* Progress bar */}
                    <div className="mt-2">
                        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                            <div
                                className={cn(
                                    "h-full transition-all duration-1000",
                                    mainDeckCount >= targetDeckSize ? "bg-green-500" : "bg-primary"
                                )}
                                style={{ width: `${Math.min(100, (mainDeckCount / targetDeckSize) * 100)}%` }}
                            />
                        </div>
                    </div>

                    {/* Type breakdown chips */}
                    {totalCount > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                            {stats.map(s => (
                                <Badge key={s.name} variant="outline" className="text-[9px] font-bold py-0 h-4 gap-1 border-border">
                                    <span className={cn("w-1.5 h-1.5 rounded-full", s.color)} />
                                    {s.name}: {s.count}
                                </Badge>
                            ))}
                        </div>
                    )}
                </div>

                {/* Deck card list — collapsible on mobile, always open on desktop */}
                <div className={cn(
                    "glass-panel rounded-xl overflow-hidden flex flex-col transition-all",
                    showDeckList ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0 lg:max-h-[2000px] lg:opacity-100"
                )}>
                    {/* List header */}
                    <div className="flex items-center justify-between p-2 border-b border-border/50">
                        <span className="text-[10px] font-bold text-muted-foreground uppercase ml-1">Card List</span>
                        {manualDeck.length > 0 && (
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 text-[10px] text-destructive hover:text-destructive/80 gap-1 px-2"
                                onClick={(e) => { e.stopPropagation(); clearManualDeck(); }}
                            >
                                <Trash2 className="h-3 w-3" />
                                Clear
                            </Button>
                        )}
                    </div>

                    {/* Card entries */}
                    <div className="p-2">
                        {manualDeck.length === 0 ? (
                            <div className="flex flex-col items-center justify-center text-center py-8 space-y-2 opacity-50">
                                <Plus className="h-8 w-8 text-muted-foreground" />
                                <p className="text-xs font-medium">Tap cards above to add them</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {groupOrder.map(group => {
                                    const cards = deckByGroup[group];
                                    if (!cards) return null;
                                    return (
                                        <div key={group} className="space-y-1">
                                            <h4 className="text-[10px] uppercase tracking-widest font-black text-muted-foreground px-2 flex items-center justify-between">
                                                {group}
                                                <span>{cards.reduce((s, c) => s + c.quantity, 0)}</span>
                                            </h4>
                                            <div className="space-y-1">
                                                {cards.map(card => {
                                                    const isMaxed = !canAddCard(card.card_id);
                                                    const details: string[] = [];
                                                    if (card.card_type) details.push(card.card_type);
                                                    if ((card as any).rarity) details.push((card as any).rarity);
                                                    if ((card as any).set_name) details.push((card as any).set_name);

                                                    const statsLine: string[] = [];
                                                    if ((card as any).mana_cost) statsLine.push((card as any).mana_cost);
                                                    if ((card as any).power && (card as any).toughness) statsLine.push(`${(card as any).power}/${(card as any).toughness}`);
                                                    if ((card as any).atk !== undefined) statsLine.push(`ATK ${(card as any).atk}`);
                                                    if ((card as any).def !== undefined) statsLine.push(`DEF ${(card as any).def}`);
                                                    if ((card as any).level) statsLine.push(`Lv${(card as any).level}`);
                                                    if ((card as any).hp) statsLine.push(`HP ${(card as any).hp}`);
                                                    if ((card as any).energy_type) statsLine.push((card as any).energy_type);
                                                    if ((card as any).attribute) statsLine.push((card as any).attribute);

                                                    return (
                                                        <div key={card.card_id} className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-muted/50 transition-colors border border-transparent hover:border-border">
                                                            {/* Thumbnail */}
                                                            <div className="w-8 h-11 sm:w-10 sm:h-14 rounded overflow-hidden shrink-0 bg-muted/30">
                                                                {card.card_image_url ? (
                                                                    <img src={card.card_image_url} alt="" className="w-full h-full object-cover" loading="lazy" />
                                                                ) : (
                                                                    <div className="w-full h-full flex items-center justify-center text-[6px] text-muted-foreground">?</div>
                                                                )}
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <p className="text-[11px] font-bold truncate leading-tight">{card.card_name}</p>
                                                                <p className="text-[8px] text-muted-foreground truncate leading-tight">
                                                                    {details.join(" · ")}
                                                                </p>
                                                                {statsLine.length > 0 && (
                                                                    <p className="text-[8px] text-primary/70 font-mono truncate leading-tight mt-0.5">
                                                                        {statsLine.join(" · ")}
                                                                    </p>
                                                                )}
                                                            </div>
                                                            <div className="flex items-center gap-1 shrink-0">
                                                                {game === 'yugioh' && toggleCardZone && (
                                                                    <Button
                                                                        size="icon"
                                                                        variant="ghost"
                                                                        className="h-7 w-7 rounded-full hover:bg-amber-500/20 hover:text-amber-500"
                                                                        onClick={() => toggleCardZone(card.card_id)}
                                                                        title={card.deck_zone === 'side' ? 'Move to Main' : 'Move to Side'}
                                                                    >
                                                                        <ArrowRightLeft className="h-3 w-3" />
                                                                    </Button>
                                                                )}
                                                                <Button
                                                                    size="icon"
                                                                    variant="ghost"
                                                                    className="h-7 w-7 rounded-full hover:bg-destructive/20 hover:text-destructive"
                                                                    onClick={() => removeFromManualDeck(card.card_id)}
                                                                >
                                                                    <Minus className="h-3 w-3" />
                                                                </Button>
                                                                <span className="text-[11px] font-mono min-w-[16px] text-center font-bold">{card.quantity}</span>
                                                                <Button
                                                                    size="icon"
                                                                    variant="ghost"
                                                                    disabled={isMaxed}
                                                                    className={cn(
                                                                        "h-7 w-7 rounded-full",
                                                                        isMaxed ? "opacity-20" : "hover:bg-green-500/20 hover:text-green-500"
                                                                    )}
                                                                    onClick={() => addToManualDeck(card)}
                                                                >
                                                                    <Plus className="h-3 w-3" />
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Finish button */}
                    <div className="p-3 sm:p-4 border-t border-border bg-muted/20">
                        <Button
                            className="w-full font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all gap-2 h-12"
                            disabled={manualDeck.length === 0}
                            onClick={confirmManualDeck}
                        >
                            <CheckCircle2 className="h-4 w-4" />
                            Finish Deck ({totalCount} cards)
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
