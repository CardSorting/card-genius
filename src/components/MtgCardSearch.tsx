import { useState } from "react";
import { useCollection } from "@/hooks/useCollection";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Plus, Minus, X, Loader2 } from "lucide-react";

type ScryfallCard = {
  id: string;
  name: string;
  mana_cost: string;
  cmc: number;
  type_line: string;
  oracle_text: string;
  colors: string[];
  color_identity: string[];
  rarity: string;
  set_name: string;
  collector_number: string;
  image_uris?: { small: string; normal: string };
  card_faces?: { image_uris?: { small: string; normal: string }; oracle_text?: string; power?: string; toughness?: string; flavor_text?: string }[];
  power?: string;
  toughness?: string;
  flavor_text?: string;
};

const MtgCardSearch = ({ onClose }: { onClose: () => void }) => {
  const { addCard } = useCollection();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ScryfallCard[]>([]);
  const [searching, setSearching] = useState(false);
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const searchCards = async () => {
    if (!query.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(`https://api.scryfall.com/cards/search?q=${encodeURIComponent(query)}&order=name&unique=cards`);
      if (res.ok) {
        const data = await res.json();
        setResults(data.data?.slice(0, 20) || []);
      } else {
        setResults([]);
      }
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const getImageUrl = (card: ScryfallCard) => {
    return card.image_uris?.small || card.card_faces?.[0]?.image_uris?.small || "";
  };

  const getCardType = (typeLine: string) => {
    if (typeLine.includes("Creature")) return "Creature";
    if (typeLine.includes("Instant")) return "Instant";
    if (typeLine.includes("Sorcery")) return "Sorcery";
    if (typeLine.includes("Enchantment")) return "Enchantment";
    if (typeLine.includes("Artifact")) return "Artifact";
    if (typeLine.includes("Planeswalker")) return "Planeswalker";
    if (typeLine.includes("Land")) return "Land";
    return "Other";
  };

  const handleAdd = (card: ScryfallCard) => {
    const qty = quantities[card.id] || 1;
    addCard.mutate({
      card_id: card.id,
      card_name: card.name,
      card_image_url: getImageUrl(card),
      card_set: card.set_name,
      card_number: card.collector_number,
      card_type: getCardType(card.type_line),
      mana_cost: card.mana_cost,
      color_identity: card.color_identity,
      cmc: card.cmc,
      rarity: card.rarity,
      oracle_text: card.oracle_text || card.card_faces?.[0]?.oracle_text,
      power: card.power || card.card_faces?.[0]?.power,
      toughness: card.toughness || card.card_faces?.[0]?.toughness,
      flavor_text: card.flavor_text || card.card_faces?.[0]?.flavor_text,
      quantity: qty,
    });
    setQuantities((prev) => ({ ...prev, [card.id]: 1 }));
  };

  return (
    <div className="space-y-4 rounded-lg border bg-card p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Search MTG Cards (Scryfall)</h3>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="Card name, type, set…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && searchCards()}
        />
        <Button size="sm" onClick={searchCards} disabled={searching}>
          {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
        </Button>
      </div>

      {results.length > 0 && (
        <div className="max-h-96 space-y-2 overflow-y-auto">
          {results.map((card) => {
            const qty = quantities[card.id] || 1;
            return (
              <Card key={card.id} className="overflow-hidden">
                <CardContent className="flex items-center gap-3 p-2">
                  {getImageUrl(card) && (
                    <img src={getImageUrl(card)} alt={card.name} className="h-16 w-12 rounded object-cover" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{card.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{card.type_line}</p>
                    <p className="text-xs text-muted-foreground">{card.set_name} · {card.rarity}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button size="icon" variant="outline" className="h-6 w-6"
                      onClick={() => setQuantities((p) => ({ ...p, [card.id]: Math.max(1, (p[card.id] || 1) - 1) }))}>
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-5 text-center text-xs">{qty}</span>
                    <Button size="icon" variant="outline" className="h-6 w-6"
                      onClick={() => setQuantities((p) => ({ ...p, [card.id]: (p[card.id] || 1) + 1 }))}>
                      <Plus className="h-3 w-3" />
                    </Button>
                    <Button size="sm" className="ml-1 h-7" onClick={() => handleAdd(card)}>
                      Add
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {results.length === 0 && !searching && query && (
        <p className="py-4 text-center text-sm text-muted-foreground">No results found</p>
      )}
    </div>
  );
};

export default MtgCardSearch;
