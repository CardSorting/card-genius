import React, { useState, useMemo } from "react";
import { Search, Plus, Minus, Trash2, CheckCircle2, Info, Layers, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { getTypeGroup, groupOrder, DeckCard } from "./types";
import { CollectionCard } from "@/hooks/useCollection";
import { cn } from "@/lib/utils";

interface ManualBuildViewProps {
    game: string;
    collection: CollectionCard[];
    manualDeck: DeckCard[];
    addToManualDeck: (card: any) => void;
    removeFromManualDeck: (cardId: string) => void;
    confirmManualDeck: () => void;
}

export function ManualBuildView({
    game,
    collection,
    manualDeck,
    addToManualDeck,
    removeFromManualDeck,
    confirmManualDeck,
}: ManualBuildViewProps) {
    const [searchQuery, setSearchQuery] = useState("");

    const filteredCollection = useMemo(() => {
        if (!collection) return [];
        return collection.filter(c =>
            c.card_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.card_type?.toLowerCase().includes(searchQuery.toLowerCase())
        ).slice(0, 50); // Limit for performance
    }, [collection, searchQuery]);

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

    return (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-280px)]">
            {/* Left: Search & Results */}
            <div className="lg:col-span-3 flex flex-col gap-4 overflow-hidden">
                <div className="relative glass-panel p-4 rounded-xl flex items-center gap-3">
                    <Search className="h-5 w-5 text-muted-foreground" />
                    <Input
                        placeholder="Search your collection..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-transparent border-none focus-visible:ring-0 text-lg p-0"
                    />
                    <Badge variant="outline" className="gap-1">
                        <Filter className="h-3 w-3" />
                        {filteredCollection.length} cards
                    </Badge>
                </div>

                <ScrollArea className="flex-1 rounded-xl glass-panel p-4">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
                        {filteredCollection.map((card) => (
                            <Card key={card.card_id} className="overflow-hidden group hover:border-primary/50 transition-all bg-card/50">
                                <div className="aspect-[2.5/3.5] relative overflow-hidden">
                                    <img
                                        src={card.card_image_url}
                                        alt={card.card_name}
                                        className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500"
                                    />
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                        <Button
                                            size="icon"
                                            variant="secondary"
                                            className="h-10 w-10 rounded-full shadow-xl"
                                            onClick={() => addToManualDeck(card)}
                                        >
                                            <Plus className="h-6 w-6" />
                                        </Button>
                                    </div>
                                    {manualDeck.find(c => c.card_id === card.card_id) && (
                                        <Badge className="absolute top-2 right-2 shadow-lg" variant="default">
                                            {manualDeck.find(c => c.card_id === card.card_id)?.quantity}x
                                        </Badge>
                                    )}
                                </div>
                                <CardContent className="p-2 space-y-1">
                                    <p className="text-[10px] font-bold truncate leading-tight">{card.card_name}</p>
                                    <p className="text-[8px] text-muted-foreground truncate uppercase tracking-tighter">{card.card_type}</p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </ScrollArea>
            </div>

            {/* Right: Current Deck List */}
            <div className="lg:col-span-1 flex flex-col gap-4 overflow-hidden">
                <div className="glass-panel p-4 rounded-xl flex flex-col gap-2">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <Layers className="h-5 w-5 text-primary" />
                            <h3 className="font-bold">Building Deck</h3>
                        </div>
                        <Badge variant="secondary" className="text-lg px-2">{totalCount}</Badge>
                    </div>

                    {/* Game-specific progress */}
                    {game === 'yugioh' && (
                        <div className="space-y-1">
                            <div className="flex justify-between text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                                <span>Main Deck</span>
                                <span>{manualDeck.filter(c => getTypeGroup(c.card_type || "", "yugioh") !== "Extra Deck").reduce((s, c) => s + c.quantity, 0)}/60</span>
                            </div>
                            <div className="h-1 bg-muted rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-primary transition-all duration-1000"
                                    style={{ width: `${Math.min(100, (manualDeck.filter(c => getTypeGroup(c.card_type || "", "yugioh") !== "Extra Deck").reduce((s, c) => s + c.quantity, 0) / 60) * 100)}%` }}
                                />
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex-1 glass-panel rounded-xl overflow-hidden flex flex-col">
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
                                                {cards.map(card => (
                                                    <div key={card.card_id} className="group flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-colors border border-transparent hover:border-white/10">
                                                        <div className="flex-1 min-w-0 pr-2">
                                                            <p className="text-[11px] font-bold truncate leading-tight">{card.card_name}</p>
                                                            <p className="text-[8px] text-muted-foreground truncate uppercase tracking-tighter">{card.card_type}</p>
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
                                                                className="h-6 w-6 rounded-full hover:bg-green-500/20 hover:text-green-500"
                                                                onClick={() => addToManualDeck(card)}
                                                            >
                                                                <Plus className="h-3 w-3" />
                                                            </Button>
                                                        </div>
                                                        <div className="group-hover:hidden text-[11px] font-mono font-bold text-primary">
                                                            {card.quantity}x
                                                        </div>
                                                    </div>
                                                ))}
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
