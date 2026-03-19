import { useState } from "react";
import { useCollection } from "@/hooks/useCollection";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Plus, Minus, X, Loader2 } from "lucide-react";
import { useReferenceSearch, type ReferenceCard } from "@/hooks/useReferenceSearch";

const YgoCardSearch = ({ onClose }: { onClose: () => void }) => {
  const { addCard } = useCollection();
  const [query, setQuery] = useState("");
  const { data: results = [], isLoading: searching } = useReferenceSearch(query, { game: "yugioh" });
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const getCardType = (type: string) => {
    if (type.includes("Fusion")) return "Fusion Monster";
    if (type.includes("Synchro")) return "Synchro Monster";
    if (type.includes("Xyz")) return "Xyz Monster";
    if (type.includes("Link")) return "Link Monster";
    if (type.includes("Ritual")) return "Ritual Monster";
    if (type.includes("Pendulum")) {
      if (type.includes("Fusion")) return "Fusion Pendulum Monster";
      if (type.includes("Synchro")) return "Synchro Pendulum Monster";
      if (type.includes("Xyz")) return "Xyz Pendulum Monster";
      return "Pendulum Monster";
    }
    if (type.includes("Token")) return "Token";
    if (type.includes("Skill")) return "Skill Card";
    if (type.includes("Monster")) return type.includes("Normal") ? "Normal Monster" : "Effect Monster";
    if (type.includes("Spell")) return "Spell Card";
    if (type.includes("Trap")) return "Trap Card";
    return "Monster";
  };

  const handleAdd = (card: ReferenceCard) => {
    const qty = quantities[card.id] || 1;
    addCard.mutate({
      card_id: card.external_id,
      card_name: card.name,
      card_image_url: card.image_url || "",
      card_type: getCardType(card.type_line || ""),
      quantity: qty,
      atk: card.atk,
      def: card.def,
      level: card.level,
      attribute: card.attribute,
      card_race: card.race,
      oracle_text: card.oracle_text,
      raw_type: card.type_line,
      market_price: card.market_price,
    });
    setQuantities((prev) => ({ ...prev, [card.id]: 1 }));
  };

  return (
    <div className="space-y-4 rounded-lg border bg-card p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Search Yu-Gi-Oh! Cards</h3>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="Card name…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Button size="sm" disabled={searching}>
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
                  {card.image_url && (
                    <img src={card.image_url} alt={card.name} className="h-16 w-12 rounded object-cover" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{card.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{card.type_line}</p>
                    <p className="text-xs text-muted-foreground">
                      {card.attribute || ""}{card.atk !== undefined ? ` · ATK ${card.atk}` : ""}{card.def !== undefined ? ` / DEF ${card.def}` : ""}
                    </p>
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

export default YgoCardSearch;
