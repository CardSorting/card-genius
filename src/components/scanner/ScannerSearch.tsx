import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Loader2, X, Plus } from "lucide-react";
import { ScanCandidate } from "./types";
import { cn } from "@/lib/utils";

interface ScannerSearchProps {
    game: string;
    onSelect: (candidate: ScanCandidate) => void;
    onQuickAdd?: (candidate: ScanCandidate) => void;
}

export const ScannerSearch = ({ game, onSelect, onQuickAdd }: ScannerSearchProps) => {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const performSearch = async () => {
        if (!query.trim()) return;
        setLoading(true);
        try {
            if (game === "mtg") {
                const res = await fetch(`https://api.scryfall.com/cards/search?q=${encodeURIComponent(query)}&order=name&unique=cards`);
                if (res.ok) {
                    const data = await res.json();
                    const mapped = data.data?.slice(0, 10).map((c: any) => ({
                        card_id: c.id,
                        card_name: c.name,
                        card_image_url: c.image_uris?.normal || c.card_faces?.[0]?.image_uris?.normal || "",
                        card_set: c.set_name,
                        card_number: c.collector_number,
                        card_type: c.type_line,
                        mana_cost: c.mana_cost,
                        rarity: c.rarity,
                        confidence: 1.0,
                        prices: {
                            usd: c.prices?.usd,
                            tcgplayer: c.prices?.usd,
                            eur: c.prices?.eur
                        }
                    }));
                    setResults(mapped || []);
                }
            } else if (game === "yugioh") {
                const res = await fetch(`https://db.ygoprodeck.com/api/v7/cardinfo.php?fname=${encodeURIComponent(query)}&num=10&offset=0`);
                if (res.ok) {
                    const data = await res.json();
                    const mapped = data.data?.slice(0, 10).map((c: any) => ({
                        card_id: String(c.id),
                        card_name: c.name,
                        card_image_url: c.card_images?.[0]?.image_url || "",
                        card_set: c.card_sets?.[0]?.set_name || "Unknown",
                        card_number: c.card_sets?.[0]?.set_code || "N/A",
                        card_type: c.type,
                        attribute: c.attribute,
                        atk: c.atk,
                        def: c.def,
                        level: c.level,
                        confidence: 1.0,
                        prices: {
                            usd: c.card_prices?.[0]?.tcgplayer_price
                        }
                    }));
                    setResults(mapped || []);
                }
            } else if (game === "pokemon") {
                const res = await fetch(`https://api.pokemontcg.io/v2/cards?q=name:"${encodeURIComponent(query)}*"&pageSize=10`);
                if (res.ok) {
                    const data = await res.json();
                    const mapped = data.data?.map((c: any) => ({
                        card_id: c.id,
                        card_name: c.name,
                        card_image_url: c.images?.small || c.images?.large || "",
                        card_set: c.set?.name || "Unknown",
                        card_number: c.number,
                        card_type: c.supertype,
                        rarity: c.rarity,
                        confidence: 1.0,
                        prices: {
                            usd: c.tcgplayer?.prices?.holofoil?.market || c.tcgplayer?.prices?.normal?.market
                        },
                        hp: c.hp,
                        abilities: c.abilities,
                        attacks: c.attacks,
                        weaknesses: c.weaknesses,
                        retreat_cost: c.retreatCost?.length || 0,
                        subtypes: c.subtypes
                    }));
                    setResults(mapped || []);
                }
            } else if (game === "sports") {
                // No free sports card search API available
                // Sports cards rely on AI scanning for identification
                setResults([]);
            }
        } catch (err) {
            console.error("Search error:", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex-1 flex flex-col p-4 gap-4 animate-fade-scale">
            <div className="relative group">
                <Input
                    placeholder="Search for a card..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && performSearch()}
                    className="h-14 pl-12 pr-4 rounded-2xl glass-panel border-white/10 text-white font-bold placeholder:text-white/20 focus:ring-primary/40 focus:border-primary/40 transition-all"
                />
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-white/20 group-focus-within:text-primary transition-colors" />
                {loading && <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 animate-spin text-primary" />}
            </div>

            <div className="flex-1 overflow-y-auto pr-1 space-y-2 custom-scrollbar">
                {results.map((card) => (
                    <div
                        key={card.card_id}
                        onClick={() => onSelect(card)}
                        className="flex items-center gap-4 p-3 rounded-2xl glass-panel border-white/5 hover:border-white/20 hover:bg-white/5 cursor-pointer transition-all active:scale-[0.98] group"
                    >
                        <div className="relative h-16 w-12 rounded-lg overflow-hidden bg-black/40 shadow-lg">
                            {card.card_image_url ? (
                                <img src={card.card_image_url} alt={card.name} className="h-full w-full object-cover" />
                            ) : (
                                <div className="h-full w-full flex items-center justify-center text-[8px] font-black text-white/10 uppercase">No Art</div>
                            )}
                        </div>

                        <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-sm text-white truncate group-hover:text-primary transition-colors">{card.card_name}</h4>
                            <div className="flex items-center gap-1.5 mt-0.5">
                                <p className="text-[10px] text-white/40 font-black uppercase tracking-wider truncate">
                                    {card.card_set}
                                </p>
                                <span className="text-[10px] text-white/20">·</span>
                                <p className="text-[10px] text-white/40 font-black uppercase tracking-wider truncate">
                                    {card.card_type}
                                </p>
                                {card.mana_cost && (
                                    <>
                                        <span className="text-[10px] text-white/20">·</span>
                                        <span className="text-[10px] font-bold text-primary/60">{card.mana_cost}</span>
                                    </>
                                )}
                                {(card.atk !== undefined || card.def !== undefined) && (
                                    <>
                                        <span className="text-[10px] text-white/20">·</span>
                                        <span className="text-[10px] font-bold text-amber-500/60">{card.atk}/{card.def}</span>
                                    </>
                                )}
                                {card.hp && (
                                    <>
                                        <span className="text-[10px] text-white/20">·</span>
                                        <span className="text-[10px] font-bold text-red-400/60">{card.hp} HP</span>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            {card.prices?.usd && (
                                <span className="text-xs font-black text-emerald-400/80 tabular-nums">
                                    ${card.prices.usd}
                                </span>
                            )}
                            <div className="flex items-center gap-1.5">
                                {onQuickAdd && (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onQuickAdd(card);
                                        }}
                                        className="h-8 w-8 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 hover:bg-emerald-500 hover:text-white transition-all shadow-lg active:scale-90"
                                        title="Quick Add (1 copy)"
                                    >
                                        <Plus className="h-4 w-4" />
                                    </button>
                                )}
                                <div
                                    className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 group-hover:bg-primary group-hover:text-white transition-all active:scale-90"
                                    title="View & Add"
                                >
                                    <Search className="h-3.5 w-3.5" />
                                </div>
                            </div>
                        </div>
                    </div>
                ))}

                {!loading && query && results.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20 text-center opacity-40">
                        <Search className="h-12 w-12 mb-4" />
                        <p className="text-xs font-black uppercase tracking-widest">No cards found</p>
                    </div>
                )}
            </div>
        </div>
    );
};
