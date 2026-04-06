import { useState, useCallback, useRef } from "react";
import { Search, Loader2, Globe, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { DeckCard } from "./types";
import { cn } from "@/lib/utils";

interface ApiCardSearchProps {
  manualDeck: DeckCard[];
  addToManualDeck: (card: any) => void;
}

type SearchResult = {
  card_id: string;
  card_name: string;
  card_image_url: string;
  card_type: string;
  rarity?: string;
  card_set?: string;
  card_number?: string;
  atk?: number;
  def?: number;
  level?: number;
  attribute?: string;
  card_race?: string;
  subtitle?: string;
};


async function searchYgo(query: string): Promise<SearchResult[]> {
  const res = await fetch(`https://db.ygoprodeck.com/api/v7/cardinfo.php?fname=${encodeURIComponent(query)}&num=30&offset=0`);
  if (!res.ok) return [];
  const data = await res.json();
  return (data.data || []).slice(0, 30).map((c: any) => {
    const t = c.type || "";
    let cardType = "Monster";
    if (t.includes("Fusion") || t.includes("Synchro") || t.includes("Xyz") || t.includes("Link")) cardType = t;
    else if (t.includes("Spell")) cardType = "Spell Card";
    else if (t.includes("Trap")) cardType = "Trap Card";
    else if (t.includes("Monster")) cardType = t.includes("Normal") ? "Normal Monster" : "Effect Monster";

    return {
      card_id: String(c.id),
      card_name: c.name,
      card_image_url: c.card_images?.[0]?.image_url_small || "",
      card_type: cardType,
      atk: c.atk,
      def: c.def,
      level: c.level,
      attribute: c.attribute,
      card_race: c.race,
      oracle_text: c.desc,
      subtitle: `${c.attribute || ""} ${c.atk !== undefined ? `ATK ${c.atk}` : ""} ${c.def !== undefined ? `DEF ${c.def}` : ""}`.trim(),
    };
  });
}


export function ApiCardSearch({ manualDeck, addToManualDeck }: ApiCardSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [lastAdded, setLastAdded] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);


  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    setSearching(true);
    setSearched(true);
    try {
      const data = await searchYgo(query);
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  }, [query]);

  const getInDeckCount = (cardId: string) => manualDeck.find(c => c.card_id === cardId)?.quantity || 0;

  const handleAdd = (card: SearchResult) => {
    const inDeck = getInDeckCount(card.card_id);
    if (inDeck >= 3) return;
    setLastAdded(card.card_id);
    setTimeout(() => setLastAdded(null), 600);
    addToManualDeck({
      card_id: card.card_id,
      card_name: card.card_name,
      card_image_url: card.card_image_url,
      card_type: card.card_type,
      rarity: card.rarity,
      card_set: card.card_set,
      card_number: card.card_number,
      atk: card.atk,
      def: card.def,
      level: card.level,
      attribute: card.attribute,
      card_race: card.card_race,
      quantity: 1,
    });
  };

  const clearSearch = () => {
    setQuery("");
    setResults([]);
    setSearched(false);
    inputRef.current?.focus();
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Search bar */}
      <div className="flex items-center gap-1.5 sm:gap-2 glass-panel p-1.5 sm:p-3 rounded-xl">
        <Search className="h-4 w-4 text-muted-foreground shrink-0 ml-1" />
        <Input
          ref={inputRef}
          placeholder={`Search YGOPRODeck...`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          className="bg-transparent border-none focus-visible:ring-0 text-sm p-0 h-9 sm:h-8"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
        />
        {query && (
          <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={clearSearch}>
            <X className="h-3.5 w-3.5" />
          </Button>
        )}
        <Button
          size="sm"
          onClick={handleSearch}
          disabled={searching || !query.trim()}
          className="h-9 sm:h-7 px-3 text-xs gap-1.5 shrink-0"
        >
          {searching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Globe className="h-3.5 w-3.5" />}
          <span className="hidden xs:inline">Search</span>
        </Button>
      </div>

      {/* Results count bar */}
      {searched && !searching && results.length > 0 && (
        <div className="flex items-center justify-between px-1">
          <p className="text-[10px] text-muted-foreground">
            {results.length} results · tap to add
          </p>
          <button onClick={clearSearch} className="text-[10px] text-primary font-bold">Clear</button>
        </div>
      )}

      {/* Results area */}
      {searching && (
        <div className="rounded-xl glass-panel p-1.5 sm:p-3">
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-6 gap-1.5 sm:gap-3">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="space-y-1">
                <Skeleton className="aspect-[2.5/3.5] w-full rounded-lg" />
                <Skeleton className="h-3 w-3/4" />
              </div>
            ))}
          </div>
        </div>
      )}

      {searched && !searching && results.length === 0 && (
        <div className="rounded-xl glass-panel p-6 flex flex-col items-center text-center space-y-2">
          <Search className="h-7 w-7 text-muted-foreground opacity-40" />
          <p className="text-xs font-bold">No results</p>
          <p className="text-[10px] text-muted-foreground">Try a different search term</p>
        </div>
      )}

      {!searching && results.length > 0 && (
        <div className="rounded-xl glass-panel p-1.5 sm:p-3">
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-6 gap-1.5 sm:gap-3">
            {results.map((card) => {
              const inDeck = getInDeckCount(card.card_id);
              const isMaxed = inDeck >= 3;
              const justAdded = lastAdded === card.card_id;

              return (
                <button
                  key={card.card_id}
                  disabled={isMaxed}
                  onClick={() => handleAdd(card)}
                  className={cn(
                    "relative rounded-lg overflow-hidden border border-border bg-card/50 text-left transition-all",
                    "active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-ring",
                    isMaxed && "opacity-50 cursor-not-allowed",
                    justAdded && "ring-2 ring-primary"
                  )}
                >
                  <div className="aspect-[2.5/3.5] relative overflow-hidden">
                    {card.card_image_url ? (
                      <img src={card.card_image_url} alt={card.card_name} className="object-cover w-full h-full" loading="lazy" />
                    ) : (
                      <div className="w-full h-full bg-muted/30 flex items-center justify-center">
                        <span className="text-[8px] text-muted-foreground">No image</span>
                      </div>
                    )}
                    {inDeck > 0 && (
                      <Badge className="absolute top-0.5 right-0.5 text-[9px] sm:text-[10px] px-1 py-0 h-4 sm:h-5" variant="default">
                        {inDeck}x
                      </Badge>
                    )}
                    {justAdded && (
                      <div className="absolute inset-0 bg-primary/20 flex items-center justify-center animate-in fade-in zoom-in duration-200">
                        <span className="text-primary font-black text-lg">+1</span>
                      </div>
                    )}
                  </div>
                  <div className="p-1 sm:p-1.5">
                    <p className="text-[7px] sm:text-[10px] font-bold truncate leading-tight">{card.card_name}</p>
                    {card.subtitle && (
                      <p className="text-[6px] sm:text-[8px] text-muted-foreground truncate leading-tight">{card.subtitle}</p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Idle prompt when focused but no search yet */}
      {!searched && !searching && results.length === 0 && (
        <div className="rounded-xl glass-panel p-6 flex flex-col items-center text-center space-y-2 opacity-60">
          <Globe className="h-8 w-8 text-muted-foreground" />
          <p className="text-xs font-bold">Type a card name and press Search</p>
          <p className="text-[10px] text-muted-foreground max-w-[200px] mx-auto">
            Results from YGOPRODeck
          </p>
        </div>
      )}
    </div>
  );
}
