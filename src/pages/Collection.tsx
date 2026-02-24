import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useCollection, CollectionCard } from "@/hooks/useCollection";
import { useSubcollections } from "@/hooks/useSubcollections";
import { useGameContext } from "@/hooks/useGameContext";
import { Button } from "@/components/ui/button";
import { Loader2, ScanLine, Search, Layers, Trash2, FolderPlus, Folder, X, FolderInput } from "lucide-react";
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

import { CardTile } from "@/components/collection/CardTile";
import { SortDrawer, SortOption } from "@/components/collection/SortDrawer";
import { CollectionStats } from "@/components/collection/CollectionStats";
import { CollectionFilters } from "@/components/collection/CollectionFilters";

import { useExport } from "@/hooks/useExport";
import { exportToShopify, exportToWooCommerce, exportToEbay, exportToTCGplayer, exportToCardmarket } from "@/utils/exportUtils";

const Collection = () => {
  const { data: cards, isLoading, updateQuantity, bulkDelete, updatePrice, bulkMove } = useCollection();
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

  const { priceMultiplier, setPriceMultiplier, handleExport } = useExport({
    cards: cards || [],
    game,
    selectedIds: isManageMode ? selectedCards : undefined
  });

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

      // Subcollection filter
      const matchesSub = activeSubcollection === "all"
        ? true
        : activeSubcollection === "unsorted"
          ? !c.subcollection_id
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

  // Derived Stats
  const totalCards = cards?.reduce((sum, c) => sum + (c.quantity || 0), 0) ?? 0;
  const uniqueCount = cards?.length ?? 0;
  const totalValue = cards?.reduce((sum, c) => sum + (c.user_price ?? 0) * (c.quantity || 0), 0) ?? 0;
  const pricedCount = cards?.filter((c) => c.user_price !== null && c.user_price !== undefined).length ?? 0;

  // Handlers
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

  const handleBulkMove = (subcollectionId: string | null) => {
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
    if (selectedCards.size === filtered.length) {
      setSelectedCards(new Set());
    } else {
      setSelectedCards(new Set(filtered.map(c => c.id)));
    }
  };

  const handleCreateSubcollection = () => {
    if (newSubName.trim()) {
      createSubcollection.mutate(newSubName.trim());
      setNewSubName("");
      setShowNewSubInput(false);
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
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="outline" className="h-9 px-3 text-[12px] font-bold shadow-sm" disabled={!cards || cards.length === 0}>
                <Layers className="mr-2 h-3.5 w-3.5" /> Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Marketplace Export</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleExport("shopify")}>Export to Shopify</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("woocommerce")}>Export to WooCommerce</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("ebay")}>Export to eBay</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("tcgplayer")}>Export to TCGplayer</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("cardmarket")}>Export to Cardmarket</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {(game === "mtg" || game === "yugioh" || game === "onepiece") && (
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

      {/* Subcollection Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
        <button
          onClick={() => setActiveSubcollection("all")}
          className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-all ${
            activeSubcollection === "all"
              ? "bg-primary text-primary-foreground shadow-md"
              : "bg-muted/50 text-muted-foreground hover:bg-muted"
          }`}
        >
          All Cards
        </button>
        <button
          onClick={() => setActiveSubcollection("unsorted")}
          className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-all ${
            activeSubcollection === "unsorted"
              ? "bg-primary text-primary-foreground shadow-md"
              : "bg-muted/50 text-muted-foreground hover:bg-muted"
          }`}
        >
          Unsorted
        </button>
        {subcollections?.map((sub) => (
          <button
            key={sub.id}
            onClick={() => setActiveSubcollection(sub.id)}
            className={`group shrink-0 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-all ${
              activeSubcollection === sub.id
                ? "bg-primary text-primary-foreground shadow-md"
                : "bg-muted/50 text-muted-foreground hover:bg-muted"
            }`}
          >
            <Folder className="h-3 w-3" />
            {sub.name}
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (confirm(`Delete "${sub.name}"? Cards will move to Unsorted.`)) {
                  removeSubcollection.mutate(sub.id);
                  if (activeSubcollection === sub.id) setActiveSubcollection("all");
                }
              }}
              className="hidden group-hover:flex h-4 w-4 items-center justify-center rounded-full hover:bg-destructive/20"
            >
              <X className="h-2.5 w-2.5" />
            </button>
          </button>
        ))}
        {showNewSubInput ? (
          <div className="flex items-center gap-1 shrink-0">
            <input
              autoFocus
              value={newSubName}
              onChange={(e) => setNewSubName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreateSubcollection();
                if (e.key === "Escape") { setShowNewSubInput(false); setNewSubName(""); }
              }}
              placeholder="Collection name"
              className="h-7 w-32 rounded-full bg-muted/50 border border-border px-3 text-[11px] font-bold focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <Button size="icon" variant="ghost" className="h-7 w-7 rounded-full" onClick={handleCreateSubcollection}>
              <FolderPlus className="h-3.5 w-3.5" />
            </Button>
          </div>
        ) : (
          <button
            onClick={() => setShowNewSubInput(true)}
            className="shrink-0 flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-muted/30 text-muted-foreground hover:bg-muted/60 transition-all border border-dashed border-border"
          >
            <FolderPlus className="h-3 w-3" /> New
          </button>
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

      <SortDrawer
        value={sortBy}
        onValueChange={setSortBy}
        open={isSortDrawerOpen}
        onOpenChange={setIsSortDrawerOpen}
      />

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

      {/* FAB - Mobile Only */}
      {isMobile && !isManageMode && (
        <div className="fixed bottom-6 right-6 z-40 animate-in fade-in zoom-in slide-in-from-bottom-10 duration-500">
          <Link to="/dashboard/scanner">
            <Button size="icon" className="h-14 w-14 rounded-full shadow-2xl shadow-primary/50 group active:scale-90 transition-transform">
              <ScanLine className="h-6 w-6 transition-transform group-hover:rotate-12" />
            </Button>
          </Link>
        </div>
      )}

      {/* Sticky Bottom - Mobile Manage Mode */}
      {isMobile && isManageMode && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-t pb-safe shadow-[0_-10px_30px_rgba(0,0,0,0.1)] animate-in slide-in-from-bottom-full duration-300">
          <div className="flex items-center justify-between p-4 px-6">
            <div className="flex flex-col">
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Selection</span>
              <span className="text-sm font-black">{selectedCards.size} Selected</span>
            </div>
            <div className="flex items-center gap-2">
              {selectedCards.size > 0 && (
                <Select onValueChange={(v) => handleBulkMove(v === "unsorted" ? null : v)}>
                  <SelectTrigger className="h-9 w-[110px] px-3 text-[10px] font-bold bg-accent/50 border-accent">
                    <FolderInput className="h-3.5 w-3.5 mr-1" />
                    <span>Move</span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unsorted">Unsorted</SelectItem>
                    {subcollections?.map((sub) => (
                      <SelectItem key={sub.id} value={sub.id}>{sub.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <Button variant="ghost" size="sm" onClick={() => setIsManageMode(false)} className="font-bold text-xs h-9">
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

export default Collection;
