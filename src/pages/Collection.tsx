import { useState, useMemo, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useCollection, CollectionCard } from "@/hooks/useCollection";
import { useSubcollections } from "@/hooks/useSubcollections";
import { useGameContext } from "@/hooks/useGameContext";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  ScanLine,
  Search,
  Layers,
  Trash2,
  FolderPlus,
  Folder,
  X,
  FolderInput,
  RefreshCcw,
  Plus,
  Check
} from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useIsMobile } from "@/hooks/use-mobile";
import CardPreviewDialog from "@/components/CardPreviewDialog";
import CardPreviewDrawer from "@/components/CardPreviewDrawer";
import MtgCardSearch from "@/components/MtgCardSearch";
import YgoCardSearch from "@/components/YgoCardSearch";
import PokemonCardSearch from "@/components/PokemonCardSearch";

import { CardTile } from "@/components/collection/CardTile";
import { SortDrawer, SortOption } from "@/components/collection/SortDrawer";
import { CollectionStats } from "@/components/collection/CollectionStats";
import { CollectionFilters } from "@/components/collection/CollectionFilters";

import { useExport } from "@/hooks/useExport";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Capacitor } from "@capacitor/core";
import { cn } from "@/lib/utils";

const Collection = () => {
  const { data: cards, isLoading, updateQuantity, bulkDelete, updatePrice, bulkMove, refetch } = useCollection();
  const { data: subcollections, create: createSubcollection, remove: removeSubcollection } = useSubcollections();
  const { game } = useGameContext();
  const isMobile = useIsMobile();

  // State
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [rarityFilter, setRarityFilter] = useState("all");
  const [searchOracleText, setSearchOracleText] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [showCardSearch, setShowCardSearch] = useState(false);
  const [previewCard, setPreviewCard] = useState<CollectionCard | null>(null);
  const [isManageMode, setIsManageMode] = useState(false);
  const [selectedCards, setSelectedCards] = useState<Set<string>>(new Set());
  const [isSortDrawerOpen, setIsSortDrawerOpen] = useState(false);
  const [activeSubcollection, setActiveSubcollection] = useState<string>("all");
  const [newSubName, setNewSubName] = useState("");
  const [showNewSubInput, setShowNewSubInput] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { priceMultiplier, setPriceMultiplier, handleExport } = useExport({
    cards: cards || [],
    game,
    selectedIds: isManageMode ? selectedCards : undefined
  });

  const triggerHaptic = async (style: ImpactStyle = ImpactStyle.Light) => {
    if (Capacitor.isNativePlatform()) {
      await Haptics.impact({ style });
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    triggerHaptic(ImpactStyle.Medium);
    await refetch();
    setTimeout(() => setIsRefreshing(false), 800);
  };

  // Derived Data
  const uniqueTypes = useMemo(() => {
    if (!cards) return [];
    const field = game === "yugioh" ? "attribute" : "card_type";
    return Array.from(new Set(cards.map((c: CollectionCard) => c[field]).filter(Boolean))) as string[];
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

      const matchesSub = activeSubcollection === "all"
        ? true
        : activeSubcollection === "unsorted"
          ? !c.subcollection_id
          : activeSubcollection === "needs-id"
            ? c.needs_identification
            : c.subcollection_id === activeSubcollection;

      return matchesSearch && matchesType && matchesRarity && matchesSub;
    });

    result = [...result].sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.card_name.localeCompare(b.card_name);
        case "quantity":
          return (b.quantity || 0) - (a.quantity || 0);
        case "rarity": {
          const rarityOrder: Record<string, number> = { "Mythic Rare": 4, "Rare": 3, "Uncommon": 2, "Common": 1 };
          return (rarityOrder[b.rarity || ""] || 0) - (rarityOrder[a.rarity || ""] || 0);
        }
        case "newest":
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

    return result;
  }, [cards, search, typeFilter, rarityFilter, searchOracleText, game, sortBy, activeSubcollection]);

  const totalCards = cards?.reduce((sum, c) => sum + (c.quantity || 0), 0) ?? 0;
  const uniqueCount = cards?.length ?? 0;
  const totalValue = cards?.reduce((sum, c) => sum + (c.user_price ?? 0) * (c.quantity || 0), 0) ?? 0;
  const pricedCount = cards?.filter((c) => c.user_price !== null && c.user_price !== undefined).length ?? 0;

  const handleMassDelete = () => {
    if (confirm(`Are you sure you want to delete ${selectedCards.size} cards?`)) {
      triggerHaptic(ImpactStyle.Heavy);
      bulkDelete.mutate(Array.from(selectedCards), {
        onSuccess: () => {
          setSelectedCards(new Set());
          setIsManageMode(false);
        }
      });
    }
  };

  const handleBulkMove = (subcollectionId: string | null) => {
    triggerHaptic(ImpactStyle.Medium);
    bulkMove.mutate(
      { ids: Array.from(selectedCards), subcollectionId },
      {
        onSuccess: () => {
          setSelectedCards(new Set());
          setIsManageMode(false);
        },
      }
    );
  };

  const toggleSelectAll = () => {
    triggerHaptic(ImpactStyle.Light);
    if (selectedCards.size === filtered.length) {
      setSelectedCards(new Set());
    } else {
      setSelectedCards(new Set(filtered.map(c => c.id)));
    }
  };

  const handleCreateSubcollection = () => {
    if (newSubName.trim()) {
      triggerHaptic(ImpactStyle.Medium);
      createSubcollection.mutate(newSubName.trim());
      setNewSubName("");
      setShowNewSubInput(false);
    }
  };

  const handleSubSelect = (id: string) => {
    triggerHaptic(ImpactStyle.Light);
    setActiveSubcollection(id);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-10 w-10 animate-spin text-primary/40" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-700 min-h-full">
      {/* Pull-to-refresh indicator */}
      <div className={cn(
        "flex justify-center transition-all duration-500 overflow-hidden bg-primary/5",
        isRefreshing ? "h-14 opacity-100" : "h-0 opacity-0"
      )}>
        <div className="flex items-center gap-2 text-primary">
          <RefreshCcw className="h-4 w-4 animate-spin" />
          <span className="text-[10px] font-black uppercase tracking-[0.3em]">Syncing Vault</span>
        </div>
      </div>

      {/* Hero Header */}
      <div className="flex flex-col gap-6 px-1">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <h1 className="text-4xl font-black tracking-tighter italic bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent leading-none">
              Vault
            </h1>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
                {uniqueCount} Unique · {totalCards} Total
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-11 w-11 rounded-2xl bg-muted/30 border border-white/5 shadow-inner active:scale-90 transition-transform"
              onClick={handleRefresh}
            >
              <RefreshCcw className={cn("h-4 w-4 text-muted-foreground", isRefreshing && "animate-spin")} />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-11 w-11 rounded-2xl bg-muted/30 border border-white/5 shadow-inner active:scale-90 transition-transform">
                  <Layers className="h-4 w-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-2xl border-white/10 bg-background/95 backdrop-blur-xl">
                <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Export Library</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-white/5" />
                <DropdownMenuItem className="text-xs font-bold rounded-xl" onClick={() => handleExport("shopify")}>Shopify</DropdownMenuItem>
                <DropdownMenuItem className="text-xs font-bold rounded-xl" onClick={() => handleExport("woocommerce")}>WooCommerce</DropdownMenuItem>
                <DropdownMenuItem className="text-xs font-bold rounded-xl" onClick={() => handleExport("ebay")}>eBay</DropdownMenuItem>
                <DropdownMenuItem className="text-xs font-bold rounded-xl" onClick={() => handleExport("tcgplayer")}>TCGplayer</DropdownMenuItem>
                <DropdownMenuItem className="text-xs font-bold rounded-xl" onClick={() => handleExport("cardmarket")}>Cardmarket</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="outline"
              onClick={() => setShowCardSearch(!showCardSearch)}
              className="h-11 rounded-2xl px-5 font-black uppercase tracking-widest text-[10px] border-white/10 active:scale-95 transition-all"
            >
              <Plus className="mr-2 h-4 w-4" /> Add
            </Button>

            <Link to="/dashboard/scanner">
              <Button className="h-11 rounded-2xl px-5 font-black uppercase tracking-widest text-[10px] shadow-xl shadow-primary/20 active:scale-95 transition-all">
                <ScanLine className="mr-2 h-4 w-4" /> Scan
              </Button>
            </Link>
          </div>
        </div>

        {/* Categories sliding segmented control */}
        <div className="relative bg-muted/20 p-1.5 rounded-[2rem] border border-white/5 shadow-inner overflow-hidden">
          <div className="flex gap-1 overflow-x-auto scrollbar-none no-scrollbar">
            {[
              { id: "all", label: "All Cards", icon: "⚡", count: cards?.length ?? 0 },
              { id: "needs-id", label: "Needs ID", icon: "⚠️", count: cards?.filter(c => c.needs_identification).length ?? 0 },
              { id: "unsorted", label: "Inbox", icon: "📥", count: cards?.filter(c => !c.subcollection_id).length ?? 0 },
              ...(subcollections || []).map(s => ({ id: s.id, label: s.name, icon: "📁", isUser: true, count: cards?.filter(c => c.subcollection_id === s.id).length ?? 0 }))
            ].map((item) => (
              <div key={item.id} className="relative group flex items-center">
                <button
                  onClick={() => handleSubSelect(item.id)}
                  className={cn(
                    "relative flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-[1.6rem] text-[10px] font-black uppercase tracking-[0.2em] transition-all whitespace-nowrap min-w-[90px]",
                    activeSubcollection === item.id
                      ? "bg-background text-foreground shadow-2xl shadow-black/50 border border-white/5 scale-100 z-10"
                      : "text-muted-foreground/40 hover:text-muted-foreground active:scale-95 scale-95"
                  )}
                >
                  <span className="text-sm">{item.icon}</span>
                  {item.label}
                  <span className={cn(
                    "ml-1 min-w-[18px] h-[18px] px-1 rounded-full text-[9px] font-black flex items-center justify-center",
                    activeSubcollection === item.id
                      ? "bg-primary/15 text-primary"
                      : "bg-muted-foreground/10 text-muted-foreground/50"
                  )}>
                    {item.count}
                  </span>
                </button>
                {(item as any).isUser && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Delete "${item.label}"?`)) {
                        triggerHaptic(ImpactStyle.Medium);
                        removeSubcollection.mutate(item.id);
                        if (activeSubcollection === item.id) setActiveSubcollection("all");
                      }
                    }}
                    className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20 scale-75"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={() => { triggerHaptic(); setShowNewSubInput(true); }}
              className="relative flex items-center justify-center gap-2 px-6 py-3 rounded-[1.6rem] text-[10px] font-black uppercase tracking-[0.2em] transition-all whitespace-nowrap min-w-[90px] border border-dashed border-white/10 text-muted-foreground/40 hover:bg-white/5"
            >
              <Plus className="h-3.5 w-3.5" />
              New
            </button>
          </div>
        </div>

        {showNewSubInput && (
          <div className="flex items-center gap-2 animate-in slide-in-from-top-2 duration-300">
            <Input
              autoFocus
              value={newSubName}
              onChange={(e) => setNewSubName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreateSubcollection();
                if (e.key === "Escape") { setShowNewSubInput(false); setNewSubName(""); }
              }}
              placeholder="Collection name..."
              className="h-12 rounded-2xl bg-muted/20 border-white/5 font-bold text-sm"
            />
            <Button size="icon" className="h-12 w-12 rounded-2xl shrink-0" onClick={handleCreateSubcollection}>
              <Check className="h-5 w-5" />
            </Button>
          </div>
        )}
      </div>

      <CollectionStats
        typeDistribution={typeDistribution}
        game={game}
        recentCardName={cards?.[0]?.card_name}
        recentCardSet={cards?.[0]?.card_set}
        totalValue={totalValue}
        pricedCount={pricedCount}
        uniqueCount={uniqueCount}
      />

      {showCardSearch && game === "mtg" && <MtgCardSearch onClose={() => setShowCardSearch(false)} />}
      {showCardSearch && game === "yugioh" && <YgoCardSearch onClose={() => setShowCardSearch(false)} />}
      {showCardSearch && game === "pokemon" && <PokemonCardSearch onClose={() => setShowCardSearch(false)} />}

      <div className="px-1">
        <CollectionFilters
          search={search}
          setSearch={setSearch}
          sortBy={sortBy}
          setSortBy={setSortBy}
          typeFilter={typeFilter}
          setTypeFilter={setTypeFilter}
          rarityFilter={rarityFilter}
          setRarityFilter={setRarityFilter}
          searchOracleText={searchOracleText}
          setSearchOracleText={setSearchOracleText}
          isManageMode={isManageMode}
          setIsManageMode={setIsManageMode}
          setIsSortDrawerOpen={setIsSortDrawerOpen}
          uniqueTypes={uniqueTypes}
          uniqueRarities={uniqueRarities}
          selectedCount={selectedCards.size}
          filteredCount={filtered.length}
          toggleSelectAll={toggleSelectAll}
          handleMassDelete={handleMassDelete}
          handleBulkMove={handleBulkMove}
          subcollections={subcollections || []}
          isMobile={isMobile}
          priceMultiplier={priceMultiplier}
          setPriceMultiplier={setPriceMultiplier}
          handleExport={handleExport}
        />
      </div>

      <SortDrawer
        value={sortBy}
        onValueChange={setSortBy}
        open={isSortDrawerOpen}
        onOpenChange={setIsSortDrawerOpen}
      />

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 text-center gap-8 px-8">
          <div className="relative">
            <div className="absolute -inset-8 bg-primary/5 rounded-full blur-3xl animate-pulse" />
            <div className="h-32 w-32 rounded-[3.5rem] bg-muted/20 flex items-center justify-center ring-1 ring-white/10 shadow-2xl relative">
              <Search className="h-12 w-12 text-muted-foreground/20" />
            </div>
          </div>
          {activeSubcollection === "needs-id" ? (
            <div className="space-y-3">
              <h3 className="text-3xl font-black tracking-tighter italic opacity-80">All Identified</h3>
              <p className="text-[11px] font-bold text-muted-foreground/60 max-w-[240px] leading-relaxed uppercase tracking-widest">
                Great job! All your cards have been successfully identified.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <h3 className="text-3xl font-black tracking-tighter italic opacity-80">Vault Empty</h3>
              <p className="text-[11px] font-bold text-muted-foreground/60 max-w-[240px] leading-relaxed uppercase tracking-widest">
                No results found. Adjust your search or start scanning to grow your library.
              </p>
            </div>
          )}
          {cards?.length === 0 && (
            <Link to="/dashboard/scanner" className="w-full max-w-[240px]">
              <Button className="rounded-[1.8rem] h-16 w-full font-black uppercase tracking-[0.2em] text-[10px] shadow-2xl active:scale-95 transition-all">
                <ScanLine className="mr-2 h-4 w-4" /> Start Scanning
              </Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-5 px-1 pb-12">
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
                if (next.has(id)) {
                  next.delete(id);
                  triggerHaptic(ImpactStyle.Light);
                } else {
                  next.add(id);
                  setIsManageMode(true);
                  triggerHaptic(ImpactStyle.Medium);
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

      {/* Sticky Bottom - Mobile Manage Mode */}
      {isMobile && isManageMode && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-3xl border-t border-white/5 pb-safe shadow-[0_-20px_50px_rgba(0,0,0,0.5)] animate-in slide-in-from-bottom-full duration-500">
          <div className="flex items-center justify-between p-5 px-8">
            <div className="flex flex-col">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 leading-none mb-1.5">Selection</span>
              <span className="text-sm font-black italic">{selectedCards.size} Selected</span>
            </div>
            <div className="flex items-center gap-3">
              {selectedCards.size > 0 && (
                <Select onValueChange={(v) => handleBulkMove(v === "unsorted" ? null : v)}>
                  <SelectTrigger className="h-12 w-[110px] px-4 text-[10px] font-black uppercase tracking-widest bg-muted/40 border-white/10 rounded-2xl shadow-inner">
                    <div className="flex items-center gap-2">
                      <FolderInput className="h-3.5 w-3.5 text-primary" />
                      <span>Move</span>
                    </div>
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-white/10">
                    <SelectItem value="unsorted" className="text-xs font-bold">Inbox</SelectItem>
                    {subcollections?.map((sub) => (
                      <SelectItem key={sub.id} value={sub.id} className="text-xs font-bold">{sub.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <Button variant="ghost" size="sm" onClick={() => { triggerHaptic(); setIsManageMode(false); }} className="font-black text-[10px] uppercase tracking-widest h-12 px-4 opacity-60">
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={selectedCards.size === 0}
                onClick={handleMassDelete}
                className="font-black text-[10px] uppercase tracking-widest h-12 px-6 rounded-2xl shadow-lg shadow-destructive/20 active:scale-95 transition-all border border-destructive/20"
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

export default Collection;
