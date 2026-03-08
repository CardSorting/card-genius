import { useState, useCallback, useRef } from "react";
import { Search, Loader2, Globe, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { DeckCard } from "./types";
import { cn } from "@/lib/utils";

interface ApiCardSearchProps {
  game: string;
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
  mana_cost?: string;
  color_identity?: string[];
  cmc?: number;
  oracle_text?: string;
  power?: string;
  toughness?: string;
  atk?: number;
  def?: number;
  level?: number;
  attribute?: string;
  card_race?: string;
  hp?: string;
  energy_type?: string;
  subtitle?: string;
};

async function searchMtg(query: string): Promise<SearchResult[]> {
  const res = await fetch(`https://api.scryfall.com/cards/search?q=${encodeURIComponent(query)}&order=name&unique=cards`);
  if (!res.ok) return [];
  const data = await res.json();
  return (data.data || []).slice(0, 30).map((c: any) => ({
    card_id: c.id,
    card_name: c.name,
    card_image_url: c.image_uris?.small || c.card_faces?.[0]?.image_uris?.small || "",
    card_type: c.type_line?.includes("Creature") ? "Creature" :
      c.type_line?.includes("Instant") ? "Instant" :
      c.type_line?.includes("Sorcery") ? "Sorcery" :
      c.type_line?.includes("Enchantment") ? "Enchantment" :
      c.type_line?.includes("Artifact") ? "Artifact" :
      c.type_line?.includes("Planeswalker") ? "Planeswalker" :
      c.type_line?.includes("Land") ? "Land" : "Other",
    rarity: c.rarity,
    card_set: c.set_name,
    card_number: c.collector_number,
    mana_cost: c.mana_cost,
    color_identity: c.color_identity,
    cmc: c.cmc,
    oracle_text: c.oracle_text || c.card_faces?.[0]?.oracle_text,
    power: c.power || c.card_faces?.[0]?.power,
    toughness: c.toughness || c.card_faces?.[0]?.toughness,
    subtitle: `${c.set_name} · ${c.rarity}`,
  }));
}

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

async function searchPokemon(query: string): Promise<SearchResult[]> {
  const res = await fetch(`https://api.pokemontcg.io/v2/cards?q=name:${encodeURIComponent(query)}*&pageSize=30`);
  if (!res.ok) return [];
  const data = await res.json();
  return (data.data || []).slice(0, 30).map((c: any) => ({
    card_id: c.id,
    card_name: c.name,
    card_image_url: c.images?.small || "",
    card_type: c.supertype || "Pokémon",
    rarity: c.rarity,
    card_set: c.set?.name,
    card_number: c.number,
    hp: c.hp,
    energy_type: c.types?.[0],
    subtitle: `${c.set?.name || ""} · ${c.rarity || ""}`,
  }));
}

async function searchOnePiece(query: string): Promise<SearchResult[]> {
  return [];
}

const searchFns: Record<string, (q: string) => Promise<SearchResult[]>> = {
  mtg: searchMtg,
  yugioh: searchYgo,
  pokemon: searchPokemon,
  onepiece: searchOnePiece,
};

const gameLabels: Record<string, string> = {
  mtg: "Scryfall",
  yugioh: "YGOPRODeck",
  pokemon: "pokemontcg.io",
  onepiece: "Card Database",
};

export function ApiCardSearch({ game, manualDeck, addToManualDeck }: ApiCardSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [lastAdded, setLastAdded] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const maxCopies = game === "yugioh" ? 3 : 4;
  const isExpanded = focused || searched || query.length > 0;

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    setSearching(true);
    setSearched(true);
    try {
      const fn = searchFns[game] || searchMtg;
      const data = await fn(query);
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  }, [query, game]);

  const getInDeckCount = (cardId: string) => manualDeck.find(c => c.card_id === cardId)?.quantity || 0;

  const handleAdd = (card: SearchResult) => {
    const inDeck = getInDeckCount(card.card_id);
    if (inDeck >= maxCopies) return;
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
      mana_cost: card.mana_cost,
      color_identity: card.color_identity,
      cmc: card.cmc,
      oracle_text: card.oracle_text,
      power: card.power,
      toughness: card.toughness,
      atk: card.atk,
      def: card.def,
      level: card.level,
      attribute: card.attribute,
      card_race: card.card_race,
      hp: card.hp,
      energy_type: card.energy_type,
      quantity: 1,
    });
  };

  const clearSearch = () => {
    setQuery("");
    setResults([]);
    setSearched(false);
    inputRef.current?.focus();
  };

  // Compact idle state — just a search prompt
  if (!isExpanded) {
    return (
      <button
        onClick={() => {
          setFocused(true);
          setTimeout(() => inputRef.current?.focus(), 50);
        }}
        className="glass-panel rounded-xl p-4 flex items-center gap-3 text-left w-full hover:border-primary/30 transition-all active:scale-[0.99]"
      >
        <div className="p-2 rounded-full bg-primary/10">
          <Search className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold">Search {gameLabels[game] || "cards"}</p>
          <p className="text-[10px] text-muted-foreground">Tap to find and add cards to your deck</p>
        </div>
        <Globe className="h-4 w-4 text-muted-foreground shrink-0" />
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {/* Search bar */}
      <div className="flex items-center gap-1.5 sm:gap-2 glass-panel p-1.5 sm:p-3 rounded-xl">
        <Search className="h-4 w-4 text-muted-foreground shrink-0 ml-1" />
        <Input
          ref={inputRef}
          placeholder={`Search ${gameLabels[game] || "cards"}...`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 200)}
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
              const isMaxed = inDeck >= maxCopies;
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
            Results from {gameLabels[game]}
          </p>
        </div>
      )}
    </div>
  );
}
