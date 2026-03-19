import { useState } from "react";
import { useReferenceSearch, type SearchOptions } from "@/hooks/useReferenceSearch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, Loader2, SlidersHorizontal, ArrowUpDown } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "react-router-dom";
import { type Game } from "@/hooks/useGameContext";

export const CatalogSearch = () => {
    const [query, setQuery] = useState("");
    const [options, setOptions] = useState<SearchOptions>({
        sortBy: "relevance",
        limit: 20
    });

    const { data: results = [], isLoading } = useReferenceSearch(query, options);

    const formatPrice = (price: number | null) => {
        return price ? `$${price.toFixed(2)}` : "N/A";
    };

    return (
        <div className="space-y-4">
            <div className="flex gap-2">
                <div className="relative flex-1">
                    <Input
                        placeholder="Search our database for cards (MTG, YGO, PKMN)..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="h-12 pl-10 rounded-xl bg-white/5 border-white/10"
                    />
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                </div>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="icon" className="h-12 w-12 rounded-xl border-white/10">
                            <SlidersHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 rounded-xl border-white/10 bg-background/95 backdrop-blur-xl">
                        <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Game Filter</DropdownMenuLabel>
                        <DropdownMenuSeparator className="bg-white/5" />
                        <DropdownMenuRadioGroup value={options.game} onValueChange={(v) => setOptions(prev => ({ ...prev, game: v as Game }))}>
                            <DropdownMenuRadioItem value="mtg" className="text-xs font-bold">Magic: The Gathering</DropdownMenuRadioItem>
                            <DropdownMenuRadioItem value="yugioh" className="text-xs font-bold">Yu-Gi-Oh!</DropdownMenuRadioItem>
                            <DropdownMenuRadioItem value="pokemon" className="text-xs font-bold">Pokémon</DropdownMenuRadioItem>
                            <DropdownMenuRadioItem value={undefined} className="text-xs font-bold">All Games</DropdownMenuRadioItem>
                        </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                </DropdownMenu>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="icon" className="h-12 w-12 rounded-xl border-white/10">
                            <ArrowUpDown className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 rounded-xl border-white/10 bg-background/95 backdrop-blur-xl">
                        <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Sort By</DropdownMenuLabel>
                        <DropdownMenuSeparator className="bg-white/5" />
                        <DropdownMenuRadioGroup value={options.sortBy} onValueChange={(v) => setOptions(prev => ({ ...prev, sortBy: v as any }))}>
                            <DropdownMenuRadioItem value="relevance" className="text-xs font-bold">Relevance</DropdownMenuRadioItem>
                            <DropdownMenuRadioItem value="price_desc" className="text-xs font-bold">Price: High to Low</DropdownMenuRadioItem>
                            <DropdownMenuRadioItem value="price_asc" className="text-xs font-bold">Price: Low to High</DropdownMenuRadioItem>
                        </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <ScrollArea className="h-[calc(100vh-280px)] rounded-2xl border border-white/5 bg-white/5 p-2">
                {isLoading && (
                    <div className="flex items-center justify-center h-40">
                        <Loader2 className="h-8 w-8 animate-spin text-primary/40" />
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {results.map((card) => (
                        <Link key={card.id} to={`/catalog/${card.id}`}>
                            <Card className="bg-white/5 border-white/10 hover:bg-white/10 transition-all cursor-pointer group">
                                <CardContent className="p-3 flex gap-4">
                                    <div className="h-24 w-18 rounded-lg overflow-hidden bg-black/40 flex-shrink-0">
                                        <img
                                            src={card.image_url || ""}
                                            alt={card.name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                        />
                                    </div>
                                    <div className="flex-1 min-w-0 py-1 flex flex-col justify-between">
                                        <div>
                                            <div className="flex items-start justify-between gap-2">
                                                <p className="text-sm font-black text-white truncate uppercase tracking-tight">
                                                    {card.name}
                                                </p>
                                                <Badge variant="outline" className="text-[8px] font-black uppercase py-0 px-1.5 border-white/10 shrink-0">
                                                    {card.game}
                                                </Badge>
                                            </div>
                                            <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest truncate">
                                                {card.set_name} • {card.collector_number}
                                            </p>
                                        </div>

                                        <div className="flex items-end justify-between mt-2">
                                            <div className="flex flex-col">
                                                <span className="text-[8px] font-black uppercase text-white/20">Market Price</span>
                                                <span className="text-sm font-black text-emerald-400">
                                                    {formatPrice(card.market_price)}
                                                </span>
                                            </div>
                                            <div className="flex gap-2">
                                                {card.low_price && (
                                                    <div className="flex flex-col items-end">
                                                        <span className="text-[8px] font-black uppercase text-white/20">Low</span>
                                                        <span className="text-[10px] font-bold text-white/60">{formatPrice(card.low_price)}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}

                    {!isLoading && query.length >= 2 && results.length === 0 && (
                        <div className="col-span-full py-20 text-center opacity-40">
                            <Search className="h-12 w-12 mx-auto mb-4 opacity-10" />
                            <p className="text-sm font-black uppercase tracking-widest">No cards found in catalog</p>
                        </div>
                    )}
                </div>
            </ScrollArea>
        </div>
    );
};
