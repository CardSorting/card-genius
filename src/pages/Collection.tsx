import { useState, useMemo } from "react";
import { useCollection, CollectionCard } from "@/hooks/useCollection";
import { useGameContext } from "@/hooks/useGameContext";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Plus, Minus, Loader2, ScanLine } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import MtgCardSearch from "@/components/MtgCardSearch";
import YgoCardSearch from "@/components/YgoCardSearch";
import CardHoverPreview from "@/components/CardHoverPreview";
import CardPreviewDialog from "@/components/CardPreviewDialog";

const energyColors: Record<string, string> = {
  Fire: "bg-energy-fire", Water: "bg-energy-water", Grass: "bg-energy-grass",
  Lightning: "bg-energy-electric", Psychic: "bg-energy-psychic", Fighting: "bg-energy-fighting",
  Darkness: "bg-energy-dark", Metal: "bg-energy-steel", Fairy: "bg-energy-fairy",
  Dragon: "bg-energy-dragon", Colorless: "bg-energy-colorless",
};

const mtgColorMap: Record<string, string> = {
  W: "bg-amber-100 text-amber-900", U: "bg-blue-500 text-white",
  B: "bg-zinc-800 text-white", R: "bg-red-500 text-white", G: "bg-green-600 text-white",
};

const ygoAttrColors: Record<string, string> = {
  DARK: "bg-purple-700 text-white", LIGHT: "bg-yellow-300 text-yellow-900",
  WATER: "bg-blue-500 text-white", FIRE: "bg-red-500 text-white",
  EARTH: "bg-amber-700 text-white", WIND: "bg-green-500 text-white",
  DIVINE: "bg-yellow-500 text-yellow-900",
};

const Collection = () => {
  const { data: cards, isLoading, updateQuantity } = useCollection();
  const { game } = useGameContext();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [showCardSearch, setShowCardSearch] = useState(false);
  const [previewCard, setPreviewCard] = useState<CollectionCard | null>(null);

  const uniqueTypes = useMemo(() => {
    if (!cards) return [];
    if (game === "pokemon") {
      return Array.from(new Set(cards.map((c) => c.energy_type).filter(Boolean))) as string[];
    } else if (game === "yugioh") {
      return Array.from(new Set(cards.map((c) => c.attribute).filter(Boolean))) as string[];
    } else {
      return Array.from(new Set(cards.map((c) => c.card_type).filter(Boolean))) as string[];
    }
  }, [cards, game]);

  const filtered = useMemo(() => {
    if (!cards) return [];
    return cards.filter((c) => {
      const matchesSearch = c.card_name.toLowerCase().includes(search.toLowerCase());
      const filterField = game === "pokemon" ? c.energy_type : game === "yugioh" ? c.attribute : c.card_type;
      const matchesType = typeFilter === "all" || filterField === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [cards, search, typeFilter, game]);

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
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h1 className="text-lg font-bold tracking-tight sm:text-2xl">Collection</h1>
          <p className="text-[11px] text-muted-foreground sm:text-sm">{uniqueCount} unique · {totalCards} total</p>
        </div>
        <div className="flex shrink-0 gap-1.5">
          {(game === "mtg" || game === "yugioh") && (
            <Button size="sm" variant="outline" className="h-8 px-2 text-[11px]" onClick={() => setShowCardSearch(true)}>
              <Search className="mr-1 h-3.5 w-3.5" /> Search
            </Button>
          )}
          <Link to="/dashboard/scanner">
            <Button size="sm" className="h-8 px-2.5 text-[11px]"><ScanLine className="mr-1 h-3.5 w-3.5" /> Scan</Button>
          </Link>
        </div>
      </div>

      {showCardSearch && game === "mtg" && <MtgCardSearch onClose={() => setShowCardSearch(false)} />}
      {showCardSearch && game === "yugioh" && <YgoCardSearch onClose={() => setShowCardSearch(false)} />}

      {/* Filters */}
      <div className="flex gap-1.5">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search cards…" value={search} onChange={(e) => setSearch(e.target.value)} className="h-9 pl-8 text-[13px]" />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="h-9 w-24 text-[11px] sm:w-36"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {uniqueTypes.map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-sm text-muted-foreground">
            {cards?.length === 0
              ? game === "pokemon" ? "No cards yet. Scan your first card!" : "No cards yet. Search or scan your first card!"
              : "No cards match your search."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
          {filtered.map((card) => (
            <CardTile
              key={card.id}
              card={card}
              game={game}
              onUpdateQuantity={updateQuantity.mutate}
              onPreview={() => setPreviewCard(card)}
            />
          ))}
        </div>
      )}

      <CardPreviewDialog
        card={previewCard}
        open={!!previewCard}
        onOpenChange={(open) => !open && setPreviewCard(null)}
        game={game}
      />
    </div>
  );
};

const CardTile = ({
  card, game, onUpdateQuantity, onPreview,
}: {
  card: CollectionCard; game: string;
  onUpdateQuantity: (args: { id: string; quantity: number }) => void;
  onPreview: () => void;
}) => {
  const [imgLoaded, setImgLoaded] = useState(false);

  return (
    <CardHoverPreview imageUrl={card.card_image_url} cardName={card.card_name}>
      <div className="group relative overflow-hidden rounded-lg border bg-card transition-all duration-200 hover:shadow-lg hover:shadow-primary/5 active:scale-[0.98]">
        <div className="cursor-pointer" onClick={onPreview}>
          {card.card_image_url ? (
            <div className="relative aspect-[2.5/3.5] overflow-hidden bg-muted">
              {!imgLoaded && <div className="absolute inset-0 animate-pulse bg-muted" />}
              <img
                src={card.card_image_url}
                alt={card.card_name}
                className={cn(
                  "h-full w-full object-cover transition-all duration-300 group-hover:scale-105",
                  imgLoaded ? "opacity-100" : "opacity-0"
                )}
                loading="lazy"
                onLoad={() => setImgLoaded(true)}
              />
              <div className="absolute right-1 top-1">
                <Badge className="bg-background/80 text-foreground backdrop-blur-sm text-[9px] font-bold shadow-sm tabular-nums px-1 py-0">
                  ×{card.quantity}
                </Badge>
              </div>
            </div>
          ) : (
            <div className="flex aspect-[2.5/3.5] items-center justify-center bg-muted text-[10px] text-muted-foreground">No image</div>
          )}
        </div>
      <div className="space-y-0.5 p-1.5">
          <p className="truncate text-[10px] font-semibold leading-tight sm:text-xs">{card.card_name}</p>
          <div className="flex items-center justify-between gap-0.5">
            {game === "pokemon" && card.energy_type && (
              <Badge variant="secondary" className={cn("text-[7px] px-1 py-0 sm:text-[9px]", energyColors[card.energy_type] && `${energyColors[card.energy_type]} text-white`)}>
                {card.energy_type}
              </Badge>
            )}
            {game === "mtg" && card.color_identity && card.color_identity.length > 0 && (
              <div className="flex gap-0.5">
                {card.color_identity.map((c) => (
                  <span key={c} className={cn("inline-flex h-3 w-3 items-center justify-center rounded-full text-[6px] font-bold", mtgColorMap[c] || "bg-muted")}>{c}</span>
                ))}
              </div>
            )}
            {game === "mtg" && (!card.color_identity || card.color_identity.length === 0) && (
              <Badge variant="secondary" className="text-[7px] px-1 py-0">C</Badge>
            )}
            {game === "yugioh" && card.attribute && (
              <Badge variant="secondary" className={cn("text-[7px] px-1 py-0 sm:text-[9px]", ygoAttrColors[card.attribute] || "")}>
                {card.attribute}
              </Badge>
            )}
            <div className="flex items-center">
              <button onClick={() => onUpdateQuantity({ id: card.id, quantity: card.quantity - 1 })}
                className="rounded-l p-1.5 text-muted-foreground transition-colors hover:bg-muted active:bg-accent touch-manipulation">
                <Minus className="h-3 w-3" />
              </button>
              <span className="min-w-[1rem] text-center text-[10px] font-bold tabular-nums text-foreground">{card.quantity}</span>
              <button onClick={() => onUpdateQuantity({ id: card.id, quantity: card.quantity + 1 })}
                className="rounded-r p-1.5 text-muted-foreground transition-colors hover:bg-muted active:bg-accent touch-manipulation">
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </CardHoverPreview>
  );
};

export default Collection;
