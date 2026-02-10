import { useState, useMemo } from "react";
import { useCollection, CollectionCard } from "@/hooks/useCollection";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Plus, Minus, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

const energyColors: Record<string, string> = {
  Fire: "bg-energy-fire",
  Water: "bg-energy-water",
  Grass: "bg-energy-grass",
  Lightning: "bg-energy-electric",
  Psychic: "bg-energy-psychic",
  Fighting: "bg-energy-fighting",
  Darkness: "bg-energy-dark",
  Metal: "bg-energy-steel",
  Fairy: "bg-energy-fairy",
  Dragon: "bg-energy-dragon",
  Colorless: "bg-energy-colorless",
};

const Collection = () => {
  const { data: cards, isLoading, updateQuantity } = useCollection();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const uniqueTypes = useMemo(() => {
    if (!cards) return [];
    const types = new Set(cards.map((c) => c.energy_type).filter(Boolean));
    return Array.from(types) as string[];
  }, [cards]);

  const filtered = useMemo(() => {
    if (!cards) return [];
    return cards.filter((c) => {
      const matchesSearch = c.card_name.toLowerCase().includes(search.toLowerCase());
      const matchesType = typeFilter === "all" || c.energy_type === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [cards, search, typeFilter]);

  const totalCards = cards?.reduce((sum, c) => sum + c.quantity, 0) ?? 0;
  const uniqueCount = cards?.length ?? 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Collection</h1>
          <p className="text-sm text-muted-foreground">
            {uniqueCount} unique · {totalCards} total
          </p>
        </div>
        <Link to="/scanner">
          <Button size="sm">
            <Plus className="mr-1 h-4 w-4" /> Scan
          </Button>
        </Link>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search cards…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {uniqueTypes.map((t) => (
              <SelectItem key={t} value={t}>{t}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-muted-foreground">
            {cards?.length === 0 ? "No cards yet. Scan your first card!" : "No cards match your search."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filtered.map((card) => (
            <CardTile key={card.id} card={card} onUpdateQuantity={updateQuantity.mutate} />
          ))}
        </div>
      )}
    </div>
  );
};

const CardTile = ({
  card,
  onUpdateQuantity,
}: {
  card: CollectionCard;
  onUpdateQuantity: (args: { id: string; quantity: number }) => void;
}) => {
  const colorClass = card.energy_type ? energyColors[card.energy_type] : "";

  return (
    <div className="group relative overflow-hidden rounded-lg border bg-card transition-shadow hover:shadow-md">
      {card.card_image_url ? (
        <img
          src={card.card_image_url}
          alt={card.card_name}
          className="aspect-[2.5/3.5] w-full object-cover"
          loading="lazy"
        />
      ) : (
        <div className="flex aspect-[2.5/3.5] items-center justify-center bg-muted text-xs text-muted-foreground">
          No image
        </div>
      )}
      <div className="space-y-1 p-2">
        <p className="truncate text-xs font-medium">{card.card_name}</p>
        <div className="flex items-center justify-between">
          {card.energy_type && (
            <Badge variant="secondary" className={cn("text-[10px]", colorClass && `${colorClass} text-white`)}>
              {card.energy_type}
            </Badge>
          )}
          <div className="flex items-center gap-1">
            <button
              onClick={() => onUpdateQuantity({ id: card.id, quantity: card.quantity - 1 })}
              className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="min-w-[1rem] text-center text-xs font-medium">{card.quantity}</span>
            <button
              onClick={() => onUpdateQuantity({ id: card.id, quantity: card.quantity + 1 })}
              className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Collection;
