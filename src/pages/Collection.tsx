import { useState, useMemo } from "react";
import { useCollection, CollectionCard } from "@/hooks/useCollection";
import { useGameContext } from "@/hooks/useGameContext";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Plus, Minus, Loader2, ScanLine, ArrowUpDown, LayoutGrid, CheckSquare, Trash2, Filter, Layers, Info, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import MtgCardSearch from "@/components/MtgCardSearch";
import YgoCardSearch from "@/components/YgoCardSearch";
import CardHoverPreview from "@/components/CardHoverPreview";
import CardPreviewDialog from "@/components/CardPreviewDialog";
import CardPreviewDrawer from "@/components/CardPreviewDrawer";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useIsMobile } from "@/hooks/use-mobile";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger, SheetFooter } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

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
  const { data: cards, isLoading, updateQuantity, bulkDelete } = useCollection();
  const { game } = useGameContext();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [rarityFilter, setRarityFilter] = useState("all");
  const [setFilter, setSetFilter] = useState("all");
  const [searchOracleText, setSearchOracleText] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "sets">("grid");
  const [sortBy, setSortBy] = useState<"name" | "quantity" | "rarity" | "newest">("newest");
  const [showCardSearch, setShowCardSearch] = useState(false);
  const [previewCard, setPreviewCard] = useState<CollectionCard | null>(null);
  const [isManageMode, setIsManageMode] = useState(false);
  const [selectedCards, setSelectedCards] = useState<Set<string>>(new Set());
  const isMobile = useIsMobile();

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

  const uniqueRarities = useMemo(() => {
    if (!cards) return [];
    return Array.from(new Set(cards.map((c) => c.rarity).filter(Boolean))) as string[];
  }, [cards]);

  const uniqueSets = useMemo(() => {
    if (!cards) return [];
    return Array.from(new Set(cards.map((c) => c.card_set).filter(Boolean))) as string[];
  }, [cards]);

  const typeDistribution = useMemo(() => {
    if (!cards) return [];
    const dist: Record<string, number> = {};
    cards.forEach((c) => {
      const type = (game === "pokemon" ? c.energy_type : game === "yugioh" ? c.attribute : c.card_type) || "Unknown";
      dist[type] = (dist[type] || 0) + (c.quantity || 1);
    });
    return Object.entries(dist)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [cards, game]);

  const filtered = useMemo(() => {
    if (!cards) return [];
    let result = cards.filter((c) => {
      const s = search.toLowerCase();
      const nameMatch = c.card_name.toLowerCase().includes(s);
      const oracleMatch = searchOracleText && c.oracle_text?.toLowerCase().includes(s);
      const matchesSearch = nameMatch || oracleMatch;

      const filterField = game === "pokemon" ? c.energy_type : game === "yugioh" ? c.attribute : c.card_type;
      const matchesType = typeFilter === "all" || filterField === typeFilter;
      const matchesRarity = rarityFilter === "all" || c.rarity === rarityFilter;
      const matchesSet = setFilter === "all" || c.card_set === setFilter;

      return matchesSearch && matchesType && matchesRarity && matchesSet;
    });

    // Apply Sorting
    result = [...result].sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.card_name.localeCompare(b.card_name);
        case "quantity":
          return (b.quantity || 0) - (a.quantity || 0);
        case "rarity":
          const rarityOrder: Record<string, number> = { "Mythic Rare": 4, "Rare": 3, "Uncommon": 2, "Common": 1 };
          return (rarityOrder[b.rarity || ""] || 0) - (rarityOrder[a.rarity || ""] || 0);
        case "newest":
        default:
          return 0; // Default Supabase order
      }
    });

    return result;
  }, [cards, search, typeFilter, rarityFilter, setFilter, searchOracleText, game, sortBy]);

  const groupedBySet = useMemo(() => {
    const groups: Record<string, CollectionCard[]> = {};
    filtered.forEach((c) => {
      const setName = c.card_set || "Unknown Set";
      if (!groups[setName]) groups[setName] = [];
      groups[setName].push(c);
    });
    return Object.entries(groups).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filtered]);

  const totalCards = cards?.reduce((sum, c) => sum + c.quantity, 0) ?? 0;
  const uniqueCount = cards?.length ?? 0;

  const handleMassDelete = () => {
    if (confirm(`Are you sure you want to delete ${selectedCards.size} cards?`)) {
      bulkDelete.mutate(Array.from(selectedCards), {
        onSuccess: () => {
          setSelectedCards(new Set());
          setIsManageMode(false);
        }
      });
    }
  };

  const toggleSelectAll = () => {
    if (selectedCards.size === filtered.length) {
      setSelectedCards(new Set());
    } else {
      setSelectedCards(new Set(filtered.map(c => c.id)));
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-20 sm:pb-8">
      {/* Header */}
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">Collection</h1>
          <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-widest sm:text-xs">
            {uniqueCount} unique · {totalCards} total
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          {(game === "mtg" || game === "yugioh") && (
            <Button size="sm" variant="outline" className="h-9 px-3 text-[12px] font-bold shadow-sm" onClick={() => setShowCardSearch(true)}>
              <Search className="mr-2 h-3.5 w-3.5" /> Search
            </Button>
          )}
          <Link to="/dashboard/scanner">
            <Button size="sm" className="h-9 px-4 text-[12px] font-bold shadow-md ring-offset-background transition-all hover:scale-105 active:scale-95">
              <ScanLine className="mr-2 h-4 w-4" /> Scan
            </Button>
          </Link>
        </div>
      </div>

      {/* Quick Stats Bar */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="group rounded-2xl border bg-card p-4 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Value Est.</p>
            <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
          </div>
          <p className="text-2xl font-black">$---.--</p>
          <p className="text-[10px] font-medium text-muted-foreground mt-1">Live from Market</p>
        </div>

        <div className="group rounded-2xl border bg-card p-4 shadow-sm transition-all hover:shadow-md overflow-hidden relative">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Distribution</p>
          <div className="flex h-6 w-full gap-0.5 rounded-sm overflow-hidden mt-1">
            {typeDistribution.slice(0, 5).map((type, i) => (
              <TooltipProvider key={type.name}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div
                      className={cn(
                        "h-full transition-all hover:brightness-110",
                        game === "pokemon" ? energyColors[type.name] :
                          game === "yugioh" ? ygoAttrColors[type.name] :
                            "bg-primary"
                      )}
                      style={{ width: `${(type.count / totalCards) * 100}%` }}
                    />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-bold">{type.name}: {type.count}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            ))}
          </div>
          <p className="text-[10px] font-medium text-muted-foreground mt-2 truncate">
            {typeDistribution[0]?.name || "None"} is dominant
          </p>
        </div>

        <div className="group rounded-2xl border bg-card p-4 shadow-sm transition-all hover:shadow-md">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Recent Add</p>
          <p className="text-lg font-black truncate leading-tight">{cards?.[0]?.card_name || "---"}</p>
          <p className="text-[10px] font-medium text-muted-foreground mt-1">{cards?.[0]?.card_set || "Missing set info"}</p>
        </div>

        <div className="group rounded-2xl border bg-card p-4 shadow-sm transition-all hover:shadow-md">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2 flex justify-between">
            Completion <span>{Math.round((uniqueCount / 100) * 100)}%</span>
          </p>
          <Progress value={(uniqueCount / 100) * 100} className="h-2" />
          <p className="text-[10px] font-medium text-muted-foreground mt-2">Target: 100 cards</p>
        </div>
      </div>

      {showCardSearch && game === "mtg" && <MtgCardSearch onClose={() => setShowCardSearch(false)} />}
      {showCardSearch && game === "yugioh" && <YgoCardSearch onClose={() => setShowCardSearch(false)} />}

      {/* Filters & Actions (Sticky on mobile) */}
      <div className="sticky top-0 z-20 -mx-4 flex flex-col gap-2 bg-background/80 px-4 py-2 backdrop-blur-md sm:relative sm:mx-0 sm:bg-transparent sm:px-0 sm:py-0 sm:backdrop-blur-none border-b sm:border-none">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search library..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 pl-9 text-[13px] font-bold shadow-sm transition-all focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
            <SelectTrigger className="h-10 w-[42px] px-0 justify-center sm:w-[130px] sm:px-3 text-[12px] font-bold shadow-sm">
              <ArrowUpDown className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Sort</span>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="name">Name (A-Z)</SelectItem>
              <SelectItem value="quantity">Quantity (High)</SelectItem>
              <SelectItem value="rarity">Rarity (High)</SelectItem>
            </SelectContent>
          </Select>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="h-10 w-10 shrink-0">
                <Filter className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px]">
              <SheetHeader>
                <SheetTitle className="font-black uppercase tracking-widest text-sm">Advanced Filters</SheetTitle>
                <SheetDescription>Refine your collection view with precise attributes.</SheetDescription>
              </SheetHeader>
              <div className="mt-8 space-y-6">
                <div className="space-y-3">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">Search Scope</Label>
                  <div className="flex items-center justify-between rounded-xl border p-3 bg-muted/30">
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold">Oracle / Effect Text</p>
                      <p className="text-[10px] text-muted-foreground">Search card descriptions</p>
                    </div>
                    <Switch checked={searchOracleText} onCheckedChange={setSearchOracleText} />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">Filter by Type</Label>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="font-bold text-xs ring-offset-background">
                      <SelectValue placeholder="All Types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      {uniqueTypes.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">Filter by Rarity</Label>
                  <Select value={rarityFilter} onValueChange={setRarityFilter}>
                    <SelectTrigger className="font-bold text-xs">
                      <SelectValue placeholder="All Rarities" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Rarities</SelectItem>
                      {uniqueRarities.map((r) => (
                        <SelectItem key={r} value={r}>{r}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">Filter by Set</Label>
                  <Select value={setFilter} onValueChange={setSetFilter}>
                    <SelectTrigger className="font-bold text-xs">
                      <SelectValue placeholder="All Sets" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Sets</SelectItem>
                      {uniqueSets.map((s) => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <SheetFooter className="absolute bottom-6 left-6 right-6">
                <Button
                  className="w-full font-bold"
                  variant="secondary"
                  onClick={() => {
                    setTypeFilter("all");
                    setRarityFilter("all");
                    setSetFilter("all");
                    setSearchOracleText(false);
                  }}
                >
                  Reset All Filters
                </Button>
              </SheetFooter>
            </SheetContent>
          </Sheet>

          <Button
            variant={isManageMode ? "secondary" : "outline"}
            size="icon"
            className={cn("h-10 w-10 shrink-0 shadow-sm", isManageMode && "ring-2 ring-primary")}
            onClick={() => {
              setIsManageMode(!isManageMode);
              setSelectedCards(new Set());
            }}
          >
            {isManageMode ? <CheckSquare className="h-4 w-4" /> : <LayoutGrid className="h-4 w-4" />}
          </Button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar sm:pb-0">
          <div className="flex bg-muted/50 p-1 rounded-lg shrink-0">
            <button
              onClick={() => setViewMode("grid")}
              className={cn(
                "px-3 py-1 text-[10px] font-bold rounded-md transition-all flex items-center gap-1.5",
                viewMode === "grid" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"
              )}
            >
              <LayoutGrid className="h-3 w-3" /> Grid
            </button>
            <button
              onClick={() => setViewMode("sets")}
              className={cn(
                "px-3 py-1 text-[10px] font-bold rounded-md transition-all flex items-center gap-1.5",
                viewMode === "sets" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"
              )}
            >
              <Layers className="h-3 w-3" /> Sets
            </button>
          </div>

          <div className="h-8 w-[1px] bg-border/50 mx-1 shrink-0" />

          {isManageMode ? (
            <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2 transition-all">
              <Button size="sm" variant="ghost" onClick={toggleSelectAll} className="h-8 px-3 text-[10px] font-bold">
                {selectedCards.size === filtered.length ? "Deselect All" : "Select All"}
              </Button>
              {selectedCards.size > 0 && (
                <Button size="sm" variant="destructive" onClick={handleMassDelete} className="h-8 px-3 text-[11px] font-bold flex items-center gap-2">
                  <Trash2 className="h-3.5 w-3.5" /> Delete {selectedCards.size}
                </Button>
              )}
            </div>
          ) : (
            <div className="flex gap-2 shrink-0">
              {typeFilter !== "all" && <Badge variant="secondary" onClick={() => setTypeFilter("all")} className="cursor-pointer h-7 text-[10px] font-bold bg-primary/10 hover:bg-primary/20">{typeFilter} ×</Badge>}
              {rarityFilter !== "all" && <Badge variant="secondary" onClick={() => setRarityFilter("all")} className="cursor-pointer h-7 text-[10px] font-bold bg-primary/10 hover:bg-primary/20">{rarityFilter} ×</Badge>}
              {setFilter !== "all" && <Badge variant="secondary" onClick={() => setSetFilter("all")} className="cursor-pointer h-7 text-[10px] font-bold bg-primary/10 hover:bg-primary/20 truncate max-w-[100px]">{setFilter} ×</Badge>}
            </div>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center opacity-50">
          <div className="mb-4 rounded-full bg-muted p-4">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <p className="text-sm font-bold text-muted-foreground">
            {cards?.length === 0
              ? `No ${game.toUpperCase()} cards yet.`
              : "No cards match your search."}
          </p>
          {cards?.length === 0 && (
            <p className="mt-1 text-xs text-muted-foreground">Scan your first card to begin your collection!</p>
          )}
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-2 gap-3 min-[450px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
          {filtered.map((card) => (
            <CardTile
              key={card.id}
              card={card}
              game={game}
              onUpdateQuantity={updateQuantity.mutate}
              onPreview={() => setPreviewCard(card)}
              isManageMode={isManageMode}
              isSelected={selectedCards.has(card.id)}
              onToggleSelect={(id) => {
                const next = new Set(selectedCards);
                if (next.has(id)) next.delete(id);
                else next.add(id);
                setSelectedCards(next);
              }}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-12">
          {groupedBySet.map(([setName, setCards]) => (
            <div key={setName} className="space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-primary/5 text-primary">
                    <Layers className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black tracking-tight">{setName}</h3>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                      <span>{setCards.length} Cards</span>
                      <span>•</span>
                      <span>{setCards.reduce((acc, c) => acc + c.quantity, 0)} Total</span>
                    </div>
                  </div>
                </div>
                {/* Completion tracker placeholder */}
                <div className="hidden sm:flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase">Set Progress</p>
                    <p className="text-xs font-black">---/---</p>
                  </div>
                  <CheckCircle2 className="h-5 w-5 text-muted-foreground/30" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 min-[450px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
                {setCards.map((card) => (
                  <CardTile
                    key={card.id}
                    card={card}
                    game={game}
                    onUpdateQuantity={updateQuantity.mutate}
                    onPreview={() => setPreviewCard(card)}
                    isManageMode={isManageMode}
                    isSelected={selectedCards.has(card.id)}
                    onToggleSelect={(id) => {
                      const next = new Set(selectedCards);
                      if (next.has(id)) next.delete(id);
                      else next.add(id);
                      setSelectedCards(next);
                    }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {isMobile ? (
        <CardPreviewDrawer
          card={previewCard}
          open={!!previewCard}
          onOpenChange={(open) => !open && setPreviewCard(null)}
          game={game}
        />
      ) : (
        <CardPreviewDialog
          card={previewCard}
          open={!!previewCard}
          onOpenChange={(open) => !open && setPreviewCard(null)}
          game={game}
        />
      )}
    </div>
  );
};

const CardTile = ({
  card, game, onUpdateQuantity, onPreview, isManageMode, isSelected, onToggleSelect,
}: {
  card: CollectionCard; game: string;
  onUpdateQuantity: (args: { id: string; quantity: number }) => void;
  onPreview: () => void;
  isManageMode?: boolean;
  isSelected?: boolean;
  onToggleSelect?: (id: string) => void;
}) => {
  const [imgLoaded, setImgLoaded] = useState(false);
  const isRare = card.rarity?.toLowerCase().includes("rare") || card.rarity?.toLowerCase().includes("mythic");

  const handleClick = (e: React.MouseEvent) => {
    if (isManageMode) {
      e.stopPropagation();
      onToggleSelect?.(card.id);
    } else {
      onPreview();
    }
  };

  return (
    <CardHoverPreview imageUrl={card.card_image_url} cardName={card.card_name}>
      <div
        onClick={handleClick}
        className={cn(
          "group relative flex flex-col overflow-hidden rounded-xl border bg-card transition-all duration-300 hover:shadow-xl active:scale-[0.98] cursor-pointer",
          isSelected ? "ring-2 ring-primary border-primary shadow-primary/20" : "hover:shadow-primary/10",
          isRare && "holographic-shine"
        )}
      >
        {isManageMode && (
          <div className="absolute left-2 top-2 z-30">
            <div className={cn(
              "h-5 w-5 rounded-md border-2 transition-all flex items-center justify-center",
              isSelected ? "bg-primary border-primary shadow-sm" : "bg-background/80 border-muted-foreground/50"
            )}>
              {isSelected && <CheckSquare className="h-4 w-4 text-primary-foreground" />}
            </div>
          </div>
        )}

        <div className="overflow-hidden">
          {card.card_image_url ? (
            <div className="relative aspect-[2.5/3.5] overflow-hidden bg-muted">
              {!imgLoaded && <div className="absolute inset-0 animate-pulse bg-muted" />}
              <img
                src={card.card_image_url}
                alt={card.card_name}
                className={cn(
                  "h-full w-full object-cover transition-all duration-500 group-hover:scale-110",
                  imgLoaded ? "opacity-100" : "opacity-0",
                  isManageMode && isSelected && "brightness-75"
                )}
                loading="lazy"
                onLoad={() => setImgLoaded(true)}
              />
              {!isManageMode && (
                <div className="absolute right-1.5 top-1.5">
                  <Badge className="bg-background/90 text-foreground backdrop-blur-md text-[10px] font-black shadow-lg tabular-nums px-1.5 py-0.5 border-none">
                    ×{card.quantity}
                  </Badge>
                </div>
              )}
            </div>
          ) : (
            <div className="flex aspect-[2.5/3.5] items-center justify-center bg-muted text-[10px] text-muted-foreground font-medium uppercase tracking-tighter">No Image</div>
          )}
        </div>

        <div className="flex flex-1 flex-col justify-between p-2 space-y-1.5">
          <p className="line-clamp-1 text-[11px] font-bold leading-none tracking-tight sm:text-xs">
            {card.card_name}
          </p>

          <div className="flex items-center justify-between gap-1 mt-auto">
            <div className="flex-1 min-w-0">
              {game === "pokemon" && card.energy_type && (
                <Badge variant="secondary" className={cn("text-[8px] px-1.5 py-0 font-bold uppercase", energyColors[card.energy_type] && `${energyColors[card.energy_type]} text-white border-none shadow-sm`)}>
                  {card.energy_type}
                </Badge>
              )}
              {game === "mtg" && card.color_identity && card.color_identity.length > 0 && (
                <div className="flex gap-0.5">
                  {card.color_identity.map((c) => (
                    <span key={c} className={cn("inline-flex h-3.5 w-3.5 items-center justify-center rounded-full text-[7px] font-black shadow-sm", mtgColorMap[c] || "bg-muted")}>{c}</span>
                  ))}
                </div>
              )}
              {game === "mtg" && (!card.color_identity || card.color_identity.length === 0) && (
                <Badge variant="secondary" className="text-[8px] px-1.5 py-0 font-bold">C</Badge>
              )}
              {game === "yugioh" && card.attribute && (
                <Badge variant="secondary" className={cn("text-[8px] px-1.5 py-0 font-bold uppercase border-none text-white shadow-sm", ygoAttrColors[card.attribute] || "")}>
                  {card.attribute}
                </Badge>
              )}
            </div>

            {!isManageMode && (
              <div className="flex items-center bg-muted/50 rounded-lg overflow-hidden border border-border/50">
                <button
                  onClick={(e) => { e.stopPropagation(); onUpdateQuantity({ id: card.id, quantity: card.quantity - 1 }); }}
                  className="p-1.25 text-muted-foreground transition-all hover:bg-destructive hover:text-destructive-foreground active:scale-90 touch-manipulation"
                  title="Decrease quantity"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="min-w-[1rem] text-center text-[10px] font-black tabular-nums text-foreground">{card.quantity}</span>
                <button
                  onClick={(e) => { e.stopPropagation(); onUpdateQuantity({ id: card.id, quantity: card.quantity + 1 }); }}
                  className="p-1.25 text-muted-foreground transition-all hover:bg-primary hover:text-primary-foreground active:scale-90 touch-manipulation"
                  title="Increase quantity"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </CardHoverPreview>
  );
};

export default Collection;
