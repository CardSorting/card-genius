import React, { useState, useMemo } from "react";
import { Search, Plus, Minus, Trash2, CheckCircle2, Info, Layers, Filter, ChevronDown, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { getTypeGroup, groupOrder, barColors, DeckCard } from "./types";
import { CollectionCard } from "@/hooks/useCollection";
import { cn } from "@/lib/utils";

interface ManualBuildViewProps {
    game: string;
    collection: CollectionCard[];
    manualDeck: DeckCard[];
    addToManualDeck: (card: any) => void;
    removeFromManualDeck: (cardId: string) => void;
    clearManualDeck: () => void;
    confirmManualDeck: () => void;
}

export function ManualBuildView({
    game,
    collection,
    manualDeck,
    addToManualDeck,
    removeFromManualDeck,
    clearManualDeck,
    confirmManualDeck,
}: ManualBuildViewProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedRarity, setSelectedRarity] = useState<string>("all");
    const [selectedSet, setSelectedSet] = useState<string>("all");
    const [selectedType, setSelectedType] = useState<string>("all");
    const [sortBy, setSortBy] = useState<"name" | "price" | "rarity">("name");
    const [showFilters, setShowFilters] = useState(false);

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

        // Sorting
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
        manualDeck.forEach(card => {
            const group = getTypeGroup(card.card_type || "", game);
            if (!groups[group]) groups[group] = [];
            groups[group].push(card);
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

    const avgCost = useMemo(() => {
        if (manualDeck.length === 0) return 0;
        const relevantCards = manualDeck.filter(c => c.cmc !== undefined || c.level !== undefined);
        if (relevantCards.length === 0) return 0;

        const totalValue = relevantCards.reduce((s, c) => s + ((c.cmc || c.level || 0) * c.quantity), 0);
        const totalQty = relevantCards.reduce((s, c) => s + c.quantity, 0);
        return (totalValue / totalQty).toFixed(1);
    }, [manualDeck]);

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
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-280px)]">
            {/* Left: Search & Results */}
            <div className="lg:col-span-3 flex flex-col gap-4 overflow-hidden">
                <div className="flex flex-col gap-2">
                    <div className="relative glass-panel p-4 rounded-xl flex items-center gap-3">
                        <Search className="h-5 w-5 text-muted-foreground" />
                        <Input
                            placeholder="Search your collection..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="bg-transparent border-none focus-visible:ring-0 text-lg p-0"
                        />
                        <div className="flex items-center gap-2">
                            <select
                                className="bg-transparent text-xs font-bold outline-none border-r border-white/10 pr-2 h-8"
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value as any)}
                            >
                                <option value="name">Name</option>
                                <option value="price">Price</option>
                                <option value="rarity">Rarity</option>
                            </select>
                            <Button
                                variant={showFilters ? "secondary" : "ghost"}
                                size="sm"
                                className="gap-2 h-8"
                                onClick={() => setShowFilters(!showFilters)}
                            >
                                <Filter className="h-4 w-4" />
                                Filters
                            </Button>
                        </div>
                        <Badge variant="outline" className="gap-1 min-w-[80px] justify-center">
                            {filteredCollection.length} cards
                        </Badge>
                    </div>

                    {showFilters && (
                        <div className="glass-panel p-3 rounded-xl grid grid-cols-1 sm:grid-cols-4 gap-3 animate-in fade-in slide-in-from-top-2 relative">
                            <div className="space-y-1">
                                <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Type</label>
                                <select
                                    className="w-full bg-background/50 border border-white/10 rounded-lg text-xs p-2 outline-none focus:border-primary"
                                    value={selectedType}
                                    onChange={(e) => setSelectedType(e.target.value)}
                                >
                                    {types.map(t => <option key={t} value={t}>{t === "all" ? "All Types" : t}</option>)}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Rarity</label>
                                <select
                                    className="w-full bg-background/50 border border-white/10 rounded-lg text-xs p-2 outline-none focus:border-primary"
                                    value={selectedRarity}
                                    onChange={(e) => setSelectedRarity(e.target.value)}
                                >
                                    {rarities.map(r => <option key={r} value={r}>{r === "all" ? "All Rarities" : r}</option>)}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Set</label>
                                <select
                                    className="w-full bg-background/50 border border-white/10 rounded-lg text-xs p-2 outline-none focus:border-primary"
                                    value={selectedSet}
                                    onChange={(e) => setSelectedSet(e.target.value)}
                                >
                                    {sets.map(s => <option key={s} value={s}>{s === "all" ? "All Sets" : s}</option>)}
                                </select>
                            </div>
                            <div className="flex items-end pb-0.5">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    disabled={!hasFiltersActive}
                                    onClick={clearFilters}
                                    className="w-full h-9 text-[10px] font-bold gap-2 text-muted-foreground hover:text-white"
                                >
                                    <X className="h-3 w-3" />
                                    Clear All
                                </Button>
                            </div>
                        </div>
                    )}
                </div>

                <ScrollArea className="flex-1 rounded-xl glass-panel p-4">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
                        {filteredCollection.map((card) => {
                            const isMaxed = !canAddCard(card.card_id);
                            const inDeckCount = manualDeck.find(c => c.card_id === card.card_id)?.quantity || 0;

                            return (
                                <Card
                                    key={card.card_id}
                                    className={cn(
                                        "overflow-hidden group hover:border-primary/50 transition-all bg-card/50",
                                        isMaxed ? "opacity-60 grayscale-[0.5] cursor-not-allowed" : "cursor-pointer"
                                    )}
                                    onClick={() => !isMaxed && addToManualDeck(card)}
                                >
                                    <div className="aspect-[2.5/3.5] relative overflow-hidden">
                                        <img
                                            src={card.card_image_url || "/placeholder.svg"}
                                            alt={card.card_name}
                                            className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500"
                                        />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                            {isMaxed ? (
                                                <Badge variant="destructive" className="font-bold">Max {maxCopies} Reached</Badge>
                                            ) : (
                                                <Plus className="h-8 w-8 text-white drop-shadow-lg" />
                                            )}
                                        </div>
                                        {inDeckCount > 0 && (
                                            <Badge className="absolute top-2 right-2 shadow-lg" variant="default">
                                                {inDeckCount}x
                                            </Badge>
                                        )}
                                        {card.market_price && (
                                            <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/70 text-[10px] font-mono font-bold text-green-400 border border-green-500/20">
                                                ${card.market_price.toFixed(2)}
                                            </div>
                                        )}
                                    </div>
                                    <CardContent className="p-2 space-y-1">
                                        <p className="text-[10px] font-bold truncate leading-tight">{card.card_name}</p>
                                        <p className="text-[8px] text-muted-foreground truncate uppercase tracking-tighter">{card.card_type}</p>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </ScrollArea>
            </div>

            {/* Right: Current Deck List */}
            <div className="lg:col-span-1 flex flex-col gap-4 overflow-hidden">
                <div className="glass-panel p-4 rounded-xl flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Layers className="h-5 w-5 text-primary" />
                            <h3 className="font-bold">Building Deck</h3>
                        </div>
                        <div className="flex flex-col items-end">
                            <Badge variant="secondary" className="text-lg px-2 font-mono">{totalCount}</Badge>
                            {totalPrice > 0 && (
                                <span className="text-[10px] font-mono text-green-400 font-bold mt-0.5">
                                    ${totalPrice.toFixed(2)}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Stats */}
                    {totalCount > 0 && (
                        <div className="space-y-3 pt-2 border-t border-white/5">
                            <div className="flex flex-wrap gap-1">
                                {stats.map(s => (
                                    <Badge key={s.name} variant="outline" className="text-[9px] font-bold py-0 h-4 gap-1 border-white/10">
                                        <span className={cn("w-1.5 h-1.5 rounded-full", s.color)} />
                                        {s.name}: {s.count}
                                    </Badge>
                                ))}
                                {(game === "mtg" || game === "yugioh") && avgCost !== "0" && (
                                    <Badge variant="outline" className="text-[9px] font-bold py-0 h-4 border-white/10 bg-white/5">
                                        Avg {game === "mtg" ? "CMC" : "Level"}: {avgCost}
                                    </Badge>
                                )}
                            </div>

                            {/* Distribution Visualizer */}
                            <div className="h-1.5 w-full bg-white/5 rounded-full flex overflow-hidden">
                                {stats.map(s => (
                                    <div
                                        key={s.name}
                                        className={cn("h-full transition-all duration-500", s.color)}
                                        style={{ width: `${(s.count / totalCount) * 100}%` }}
                                        title={`${s.name}: ${s.count}`}
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Game-specific progress bar */}
                    <div className="space-y-1">
                        <div className="flex justify-between text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                            <span>{game === 'yugioh' ? 'Main Deck' : 'Total Progress'}</span>
                            <span>{mainDeckCount}/{targetDeckSize}</span>
                        </div>
                        <div className="h-1 bg-muted rounded-full overflow-hidden">
                            <div
                                className={cn(
                                    "h-full transition-all duration-1000",
                                    mainDeckCount >= targetDeckSize ? "bg-green-500" : "bg-primary"
                                )}
                                style={{ width: `${Math.min(100, (mainDeckCount / targetDeckSize) * 100)}%` }}
                            />
                        </div>
                        {mainDeckCount > targetDeckSize && (
                            <p className="text-[8px] text-amber-500 font-bold uppercase text-center animate-pulse">
                                Over {targetDeckSize} card limit
                            </p>
                        )}
                    </div>
                </div>

                <div className="flex-1 glass-panel rounded-xl overflow-hidden flex flex-col">
                    <div className="flex items-center justify-between p-2 border-b border-white/5">
                        <span className="text-[10px] font-bold text-muted-foreground uppercase ml-1">Card List</span>
                        {manualDeck.length > 0 && (
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 text-[10px] text-red-400 hover:text-red-300 hover:bg-red-500/10 gap-1 px-2"
                                onClick={clearManualDeck}
                            >
                                <Trash2 className="h-3 w-3" />
                                Clear
                            </Button>
                        )}
                    </div>

                    <ScrollArea className="flex-1 p-2">
                        {manualDeck.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4 opacity-50">
                                <Plus className="h-12 w-12 text-muted-foreground animate-pulse" />
                                <p className="text-xs font-medium">Add cards from your collection to start building.</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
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
                                                    return (
                                                        <div key={card.card_id} className="group flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-colors border border-transparent hover:border-white/10">
                                                            <div className="flex-1 min-w-0 pr-2">
                                                                <p className="text-[11px] font-bold truncate leading-tight">{card.card_name}</p>
                                                                <p className="text-[8px] text-muted-foreground truncate uppercase tracking-tighter">
                                                                    {card.card_type}
                                                                    {card.rarity && ` • ${card.rarity}`}
                                                                </p>
                                                            </div>
                                                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                <Button
                                                                    size="icon"
                                                                    variant="ghost"
                                                                    className="h-6 w-6 rounded-full hover:bg-red-500/20 hover:text-red-500"
                                                                    onClick={() => removeFromManualDeck(card.card_id)}
                                                                >
                                                                    <Minus className="h-3 w-3" />
                                                                </Button>
                                                                <span className="text-[10px] font-mono min-w-[12px] text-center">{card.quantity}</span>
                                                                <Button
                                                                    size="icon"
                                                                    variant="ghost"
                                                                    disabled={isMaxed}
                                                                    className={cn(
                                                                        "h-6 w-6 rounded-full",
                                                                        isMaxed ? "opacity-20" : "hover:bg-green-500/20 hover:text-green-500"
                                                                    )}
                                                                    onClick={() => addToManualDeck(card)}
                                                                >
                                                                    <Plus className="h-3 w-3" />
                                                                </Button>
                                                            </div>
                                                            <div className="group-hover:hidden text-[11px] font-mono font-bold text-primary">
                                                                {card.quantity}x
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
                    </ScrollArea>

                    <div className="p-4 border-t border-white/10 bg-black/20">
                        <Button
                            className="w-full font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all gap-2"
                            disabled={manualDeck.length === 0}
                            onClick={confirmManualDeck}
                        >
                            <CheckCircle2 className="h-4 w-4" />
                            Finish Deck
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
