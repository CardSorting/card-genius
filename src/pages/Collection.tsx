import { useState, useMemo, useRef, useCallback, useEffect } from "react";
import { useCollection, CollectionCard } from "@/hooks/useCollection";
import { useGameContext } from "@/hooks/useGameContext";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Plus, Minus, Loader2, ScanLine, ArrowUpDown, LayoutGrid, CheckSquare, Trash2, Filter, Layers, Info, CheckCircle2, MoreHorizontal, X, DollarSign, Camera } from "lucide-react";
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

const SortDrawer = ({
  value,
  onValueChange,
  open,
  onOpenChange
}: {
  value: string;
  onValueChange: (v: any) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const options = [
    { value: "newest", label: "Newest First" },
    { value: "name", label: "Name (A-Z)" },
    { value: "quantity", label: "Quantity (High)" },
    { value: "rarity", label: "Rarity (High)" },
  ];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-[20px] px-0 pb-safe">
        <SheetHeader className="px-6 pb-2 pt-4">
          <SheetTitle className="text-left text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Sort By</SheetTitle>
        </SheetHeader>
        <div className="flex flex-col">
          {options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => {
                onValueChange(opt.value);
                onOpenChange(false);
              }}
              className={cn(
                "flex items-center justify-between px-6 py-4 text-left transition-all active:bg-muted/50",
                value === opt.value ? "bg-primary/5 text-primary font-bold" : "text-foreground font-medium"
              )}
            >
              <span className="text-[13px]">{opt.label}</span>
              {value === opt.value && <CheckCircle2 className="h-4 w-4" />}
            </button>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
};

const Collection = () => {
  const { data: cards, isLoading, updateQuantity, bulkDelete, updatePrice } = useCollection();
  const { game } = useGameContext();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [rarityFilter, setRarityFilter] = useState("all");
  const [searchOracleText, setSearchOracleText] = useState(false);
  const [sortBy, setSortBy] = useState<"name" | "quantity" | "rarity" | "newest">("newest");
  const [showCardSearch, setShowCardSearch] = useState(false);
  const [previewCard, setPreviewCard] = useState<CollectionCard | null>(null);
  const [isManageMode, setIsManageMode] = useState(false);
  const [selectedCards, setSelectedCards] = useState<Set<string>>(new Set());
  const [isSortDrawerOpen, setIsSortDrawerOpen] = useState(false);
  const isMobile = useIsMobile();

  const uniqueTypes = useMemo(() => {
    if (!cards) return [];
    if (game === "yugioh") {
      return Array.from(new Set(cards.map((c) => c.attribute).filter(Boolean))) as string[];
    } else {
      return Array.from(new Set(cards.map((c) => c.card_type).filter(Boolean))) as string[];
    }
  }, [cards, game]);

  const uniqueRarities = useMemo(() => {
    if (!cards) return [];
    return Array.from(new Set(cards.map((c) => c.rarity).filter(Boolean))) as string[];
  }, [cards]);

  const typeDistribution = useMemo(() => {
    if (!cards) return [];
    const dist: Record<string, number> = {};
    cards.forEach((c) => {
      const type = (game === "yugioh" ? c.attribute : c.card_type) || "Unknown";
      dist[type] = (dist[type] || 0) + (c.quantity || 1);
    });
    const total = cards.reduce((acc, c) => acc + (c.quantity || 1), 0);
    return Object.entries(dist)
      .map(([name, count]) => ({ name, count, percentage: (count / total) * 100 }))
      .sort((a, b) => b.count - a.count);
  }, [cards, game]);

  const filtered = useMemo(() => {
    if (!cards) return [];
    let result = cards.filter((c) => {
      const s = search.toLowerCase();
      const nameMatch = c.card_name.toLowerCase().includes(s);
      const oracleMatch = searchOracleText && c.oracle_text?.toLowerCase().includes(s);
      const matchesSearch = nameMatch || oracleMatch;

      const filterField = game === "yugioh" ? c.attribute : c.card_type;
      const matchesType = typeFilter === "all" || filterField === typeFilter;
      const matchesRarity = rarityFilter === "all" || c.rarity === rarityFilter;

      return matchesSearch && matchesType && matchesRarity;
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
  }, [cards, search, typeFilter, rarityFilter, searchOracleText, game, sortBy]);

  const totalCards = cards?.reduce((sum, c) => sum + c.quantity, 0) ?? 0;
  const uniqueCount = cards?.length ?? 0;
  const totalValue = cards?.reduce((sum, c) => sum + (c.user_price ?? 0) * c.quantity, 0) ?? 0;
  const pricedCount = cards?.filter((c) => c.user_price !== null && c.user_price !== undefined).length ?? 0;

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
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
                        game === "yugioh" ? ygoAttrColors[type.name] :
                          "bg-primary"
                      )}
                      style={{ width: `${type.percentage}%` }}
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
          <p className="text-[10px] font-medium text-muted-foreground mt-1">{cards?.[0]?.card_set || "Library entry"}</p>
        </div>

        <div className="group rounded-2xl border bg-card p-4 shadow-sm transition-all hover:shadow-md">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1">
            <DollarSign className="h-3 w-3" /> Collection Value
          </p>
          <p className="text-xl font-black tracking-tight leading-tight">
            ${totalValue.toFixed(2)}
          </p>
          <p className="text-[10px] font-medium text-muted-foreground mt-1">{pricedCount} of {uniqueCount} priced</p>
        </div>
      </div>

      {showCardSearch && game === "mtg" && <MtgCardSearch onClose={() => setShowCardSearch(false)} />}
      {showCardSearch && game === "yugioh" && <YgoCardSearch onClose={() => setShowCardSearch(false)} />}

      {/* Filters & Actions (Sticky on mobile) */}
      <div className="sticky top-0 z-20 -mx-3.5 flex flex-col gap-2 bg-background/95 px-3.5 py-3 backdrop-blur-xl sm:relative sm:mx-0 sm:bg-transparent sm:px-0 sm:py-0 sm:backdrop-blur-none border-b sm:border-none shadow-sm sm:shadow-none transition-all">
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

          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10 shrink-0 sm:hidden"
            onClick={() => setIsSortDrawerOpen(true)}
          >
            <ArrowUpDown className="h-4 w-4" />
          </Button>

          <div className="hidden sm:block">
            <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
              <SelectTrigger className="h-10 w-[130px] px-3 text-[12px] font-bold shadow-sm">
                <ArrowUpDown className="h-4 w-4 mr-2" />
                <span>Sort</span>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="name">Name (A-Z)</SelectItem>
                <SelectItem value="quantity">Quantity (High)</SelectItem>
                <SelectItem value="rarity">Rarity (High)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <SortDrawer
            value={sortBy}
            onValueChange={setSortBy}
            open={isSortDrawerOpen}
            onOpenChange={setIsSortDrawerOpen}
          />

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
              </div>
              <SheetFooter className="absolute bottom-6 left-6 right-6">
                <Button
                  className="w-full font-bold"
                  variant="secondary"
                  onClick={() => {
                    setTypeFilter("all");
                    setRarityFilter("all");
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
          {isManageMode ? (
            <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2 transition-all">
              <Button size="sm" variant="ghost" onClick={toggleSelectAll} className="h-8 px-3 text-[10px] font-bold">
                {selectedCards.size === filtered.length ? "Deselect All" : "Select All"}
              </Button>
              {selectedCards.size > 0 && !isMobile && (
                <Button size="sm" variant="destructive" onClick={handleMassDelete} className="h-8 px-3 text-[11px] font-bold flex items-center gap-2">
                  <Trash2 className="h-3.5 w-3.5" /> Delete {selectedCards.size}
                </Button>
              )}
            </div>
          ) : (
            <div className="flex gap-2 shrink-0">
              {typeFilter !== "all" && <Badge variant="secondary" onClick={() => setTypeFilter("all")} className="cursor-pointer h-7 text-[10px] font-bold bg-primary/10 hover:bg-primary/20">{typeFilter} ×</Badge>}
              {rarityFilter !== "all" && <Badge variant="secondary" onClick={() => setRarityFilter("all")} className="cursor-pointer h-7 text-[10px] font-bold bg-primary/10 hover:bg-primary/20">{rarityFilter} ×</Badge>}
            </div>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="mb-6 rounded-3xl bg-muted/30 p-8 ring-1 ring-border shadow-inner">
            <Search className="h-10 w-10 text-muted-foreground/40" />
          </div>
          <h3 className="text-xl font-black tracking-tight mb-2">
            {cards?.length === 0 ? "Empty Library" : "No results found"}
          </h3>
          <p className="max-w-[240px] text-xs font-medium text-muted-foreground leading-relaxed">
            {cards?.length === 0
              ? `Your ${game.toUpperCase()} collection is waiting for its first card.`
              : "Try adjusting your filters or searching for something else."}
          </p>
          {cards?.length === 0 && (
            <Link to="/dashboard/scanner" className="mt-8">
              <Button className="rounded-full px-8 font-bold shadow-lg shadow-primary/20">
                <ScanLine className="mr-2 h-4 w-4" /> Start Scanning
              </Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 min-[450px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
          {filtered.map((card) => (
            <CardTile
              key={card.id}
              card={card}
              game={game}
              onUpdateQuantity={updateQuantity.mutate}
              onUpdatePrice={updatePrice.mutate}
              onPreview={() => setPreviewCard(card)}
              isManageMode={isManageMode}
              isSelected={selectedCards.has(card.id)}
              onToggleSelect={(id) => {
                const next = new Set(selectedCards);
                if (next.has(id)) next.delete(id);
                else {
                  next.add(id);
                  setIsManageMode(true);
                }
                setSelectedCards(next);
              }}
            />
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

      {/* Floating Action Button (FAB) - Mobile Only */}
      {isMobile && !isManageMode && (
        <div className="fixed bottom-6 right-6 z-40 animate-in fade-in zoom-in slide-in-from-bottom-10 duration-500">
          <Link to="/dashboard/scanner">
            <Button size="icon" className="h-14 w-14 rounded-full shadow-2xl shadow-primary/50 group active:scale-90 transition-transform">
              <ScanLine className="h-6 w-6 transition-transform group-hover:rotate-12" />
            </Button>
          </Link>
        </div>
      )}

      {/* Sticky Bottom Action Bar - Mobile Manage Mode */}
      {isMobile && isManageMode && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-t pb-safe shadow-[0_-10px_30px_rgba(0,0,0,0.1)] animate-in slide-in-from-bottom-full duration-300">
          <div className="flex items-center justify-between p-4 px-6">
            <div className="flex flex-col">
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Selection</span>
              <span className="text-sm font-black">{selectedCards.size} Selected</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsManageMode(false)}
                className="font-bold text-xs h-9"
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={selectedCards.size === 0}
                onClick={handleMassDelete}
                className="font-bold text-xs h-9 px-4 shadow-lg shadow-destructive/20 active:scale-95 transition-all"
              >
                <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const CardTile = ({
  card, game, onUpdateQuantity, onUpdatePrice, onPreview, isManageMode, isSelected, onToggleSelect,
}: {
  card: CollectionCard; game: string;
  onUpdateQuantity: (args: { id: string; quantity: number }) => void;
  onUpdatePrice: (args: { id: string; price: number | null }) => void;
  onPreview: () => void;
  isManageMode?: boolean;
  isSelected?: boolean;
  onToggleSelect?: (id: string) => void;
}) => {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [editingPrice, setEditingPrice] = useState(false);
  const [priceInput, setPriceInput] = useState(card.user_price?.toString() ?? "");
  const [showUserPhoto, setShowUserPhoto] = useState(false);
  const isRare = card.rarity?.toLowerCase().includes("rare") || card.rarity?.toLowerCase().includes("mythic");
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);

  const startLongPress = useCallback(() => {
    longPressTimer.current = setTimeout(() => {
      if (!isManageMode) {
        onToggleSelect?.(card.id);
        // Haptic feedback if available
        if ("vibrate" in navigator) navigator.vibrate(50);
      }
    }, 500);
  }, [card.id, isManageMode, onToggleSelect]);

  const clearLongPress = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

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
        onMouseDown={startLongPress}
        onMouseUp={clearLongPress}
        onMouseLeave={clearLongPress}
        onTouchStart={startLongPress}
        onTouchEnd={clearLongPress}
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
          {(showUserPhoto && card.user_photo_url) || card.card_image_url ? (
            <div className="relative aspect-[2.5/3.5] overflow-hidden bg-muted">
              {!imgLoaded && <div className="absolute inset-0 animate-pulse bg-muted" />}
              <img
                src={(showUserPhoto && card.user_photo_url) ? card.user_photo_url : (card.card_image_url || "")}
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
              {/* Photo toggle button */}
              {!isManageMode && card.user_photo_url && (
                <button
                  onClick={(e) => { e.stopPropagation(); setShowUserPhoto(!showUserPhoto); setImgLoaded(false); }}
                  className="absolute left-1.5 top-1.5 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-background/80 backdrop-blur-md text-foreground shadow-md transition-all hover:bg-background active:scale-90"
                  title={showUserPhoto ? "Show official image" : "Show your photo"}
                >
                  <Camera className="h-3 w-3" />
                </button>
              )}
            </div>
          ) : (
            <div className="flex aspect-[2.5/3.5] items-center justify-center bg-muted text-[10px] text-muted-foreground font-medium uppercase tracking-tighter">No Image</div>
          )}
        </div>

        <div className="flex flex-1 flex-col justify-between p-2 space-y-1">
          <p className="line-clamp-1 text-[11px] font-bold leading-none tracking-tight sm:text-xs">
            {card.card_name}
          </p>

          {/* Price row */}
          {!isManageMode && (
            <div className="flex items-center gap-1">
              {editingPrice ? (
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  onBlur={() => {
                    const val = parseFloat(priceInput);
                    onUpdatePrice({ id: card.id, price: isNaN(val) ? null : val });
                    setEditingPrice(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                    if (e.key === "Escape") { setPriceInput(card.user_price?.toString() ?? ""); setEditingPrice(false); }
                  }}
                  onClick={(e) => e.stopPropagation()}
                  autoFocus
                  className="w-full h-5 text-[10px] font-bold bg-muted/50 border border-primary/30 rounded px-1 focus:outline-none focus:ring-1 focus:ring-primary/50"
                  placeholder="0.00"
                />
              ) : (
                <button
                  onClick={(e) => { e.stopPropagation(); setEditingPrice(true); setPriceInput(card.user_price?.toString() ?? ""); }}
                  className={cn(
                    "flex items-center gap-0.5 text-[10px] font-bold transition-colors rounded px-1 py-0.5 -ml-1",
                    card.user_price != null
                      ? "text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10"
                      : "text-muted-foreground/50 hover:bg-muted/50 hover:text-muted-foreground"
                  )}
                  title="Set price"
                >
                  <DollarSign className="h-2.5 w-2.5" />
                  {card.user_price != null ? card.user_price.toFixed(2) : "Set price"}
                </button>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-1 mt-auto">
            <div className="flex-1 min-w-0">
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
