import { Search, ArrowUpDown, Filter, LayoutGrid, CheckSquare, Trash2, Download, Percent, FolderInput } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger, SheetFooter } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { SortOption } from "./SortDrawer";
import { Subcollection } from "@/hooks/useSubcollections";

interface CollectionFiltersProps {
    search: string;
    setSearch: (v: string) => void;
    sortBy: SortOption;
    setSortBy: (v: SortOption) => void;
    typeFilter: string;
    setTypeFilter: (v: string) => void;
    rarityFilter: string;
    setRarityFilter: (v: string) => void;
    searchDescription: boolean;
    setSearchDescription: (v: boolean) => void;
    isManageMode: boolean;
    setIsManageMode: (v: boolean) => void;
    setIsSortDrawerOpen: (v: boolean) => void;
    uniqueTypes: string[];
    uniqueRarities: string[];
    selectedCount: number;
    filteredCount: number;
    toggleSelectAll: () => void;
    handleMassDelete: () => void;
    handleBulkMove: (subcollectionId: string | null) => void;
    subcollections: Subcollection[];
    isMobile: boolean;
    priceMultiplier: number;
    setPriceMultiplier: (v: number) => void;
    handleExport: (type: "shopify" | "woocommerce" | "ebay" | "tcgplayer" | "cardmarket") => void;
}

export const CollectionFilters = ({
    search,
    setSearch,
    sortBy,
    setSortBy,
    typeFilter,
    setTypeFilter,
    rarityFilter,
    setRarityFilter,
    searchDescription,
    setSearchDescription,
    isManageMode,
    setIsManageMode,
    setIsSortDrawerOpen,
    uniqueTypes,
    uniqueRarities,
    selectedCount,
    filteredCount,
    toggleSelectAll,
    handleMassDelete,
    handleBulkMove,
    subcollections,
    isMobile,
    priceMultiplier,
    setPriceMultiplier,
    handleExport,
}: CollectionFiltersProps) => {
    return (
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
                    <Select value={sortBy} onValueChange={(v: SortOption) => setSortBy(v)}>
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
                                <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider mb-2 block">Export Pricing Buffer</Label>
                                <div className="relative">
                                    <Percent className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        type="number"
                                        step="0.01"
                                        min="0.5"
                                        max="2.0"
                                        value={priceMultiplier}
                                        onChange={(e) => setPriceMultiplier(parseFloat(e.target.value) || 1.0)}
                                        className="h-9 pl-9 text-xs font-bold"
                                        placeholder="1.00 (Original Price)"
                                    />
                                    <p className="text-[10px] text-muted-foreground mt-1.5 px-1 leading-relaxed">
                                        Automatically adjust your exported prices to account for marketplace fees.
                                        <span className="font-bold text-primary ml-1">(1.10 = +10%)</span>
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <Label className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">Search Scope</Label>
                                <div className="flex items-center justify-between rounded-xl border p-3 bg-muted/30">
                                    <div className="space-y-0.5">
                                        <p className="text-xs font-bold">Card Description / Effects</p>
                                        <p className="text-[10px] text-muted-foreground">Search card text</p>
                                    </div>
                                    <Switch checked={searchDescription} onCheckedChange={setSearchDescription} />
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
                                    setSearchDescription(false);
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
                    }}
                >
                    {isManageMode ? <CheckSquare className="h-4 w-4" /> : <LayoutGrid className="h-4 w-4" />}
                </Button>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar sm:pb-0">
                {isManageMode ? (
                    <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2 transition-all">
                        <Button size="sm" variant="ghost" onClick={toggleSelectAll} className="h-8 px-3 text-[10px] font-bold">
                            {selectedCount === filteredCount ? "Deselect All" : "Select All"}
                        </Button>

                        {selectedCount > 0 && (
                            <Select onValueChange={(v) => handleExport(v as "shopify" | "woocommerce" | "ebay" | "tcgplayer" | "cardmarket")}>
                                <SelectTrigger className="h-8 w-[140px] px-3 text-[10px] font-bold bg-primary/10 border-primary/20 hover:bg-primary/20 transition-all">
                                    <Download className="h-3.5 w-3.5 mr-2" />
                                    <span>Export {selectedCount}</span>
                                </SelectTrigger>
                                <SelectContent>
                                    <Label className="text-[9px] uppercase tracking-widest text-muted-foreground px-2 py-1">Marketplaces</Label>
                                    <SelectItem value="shopify">Shopify CSV</SelectItem>
                                    <SelectItem value="woocommerce">WooCommerce CSV</SelectItem>
                                    <SelectItem value="ebay">eBay CSV</SelectItem>
                                    <SelectItem value="tcgplayer">TCGplayer CSV</SelectItem>
                                    <SelectItem value="cardmarket">Cardmarket CSV</SelectItem>
                                </SelectContent>
                            </Select>
                        )}

                        {selectedCount > 0 && (
                            <Select onValueChange={(v) => handleBulkMove(v === "unsorted" ? null : v)}>
                                <SelectTrigger className="h-8 w-[140px] px-3 text-[10px] font-bold bg-accent/50 border-accent hover:bg-accent transition-all">
                                    <FolderInput className="h-3.5 w-3.5 mr-2" />
                                    <span>Move {selectedCount}</span>
                                </SelectTrigger>
                                <SelectContent>
                                    <Label className="text-[9px] uppercase tracking-widest text-muted-foreground px-2 py-1">Move to</Label>
                                    <SelectItem value="unsorted">Inbox</SelectItem>
                                    {subcollections.map((sub) => (
                                        <SelectItem key={sub.id} value={sub.id}>{sub.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}

                        {selectedCount > 0 && !isMobile && (
                            <Button size="sm" variant="destructive" onClick={handleMassDelete} className="h-8 px-3 text-[11px] font-bold flex items-center gap-2">
                                <Trash2 className="h-3.5 w-3.5" /> Delete {selectedCount}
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
    );
};


