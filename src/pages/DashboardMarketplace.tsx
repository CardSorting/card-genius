import { useState, useMemo, useRef, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { 
  Search, 
  ShoppingBag, 
  TrendingUp, 
  ArrowDownUp,
  Sparkles,
  ChevronRight,
  Clock,
  ArrowRight,
  RefreshCcw,
  Heart,
  Filter,
  X,
  Check
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Slider } from "@/components/ui/slider";
import ListingCard, { type MarketListing } from "@/components/marketplace/ListingCard";
import { cn } from "@/lib/utils";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Capacitor } from "@capacitor/core";

const DASHBOARD_GAMES = [
  { id: "all", label: "All", icon: "🌐" },
  { id: "mtg", label: "Magic", icon: "🔮" },
  { id: "yugioh", label: "YGO", icon: "🌀" },
  { id: "pokemon", label: "PKMN", icon: "⚡" },
  { id: "onepiece", label: "OP", icon: "🏴‍☠️" },
];

const CONDITIONS = ["Near Mint", "Lightly Played", "Moderately Played", "Heavily Played", "Damaged"];

const ListingSkeleton = () => (
  <div className="flex flex-col gap-2 animate-pulse px-1">
    <div className="aspect-[2.5/3.5] rounded-[2.5rem] bg-muted/40 w-full" />
    <div className="space-y-2 px-3 mt-1">
      <div className="h-4 w-3/4 bg-muted/40 rounded-full" />
      <div className="h-3 w-1/3 bg-muted/40 rounded-full" />
    </div>
  </div>
);

const DashboardMarketplace = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [gameFilter, setGameFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [isSortDrawerOpen, setIsSortDrawerOpen] = useState(false);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Filter States
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [selectedConditions, setSelectedConditions] = useState<string[]>([]);

  const { data: listings, isLoading, isFetching } = useQuery({
    queryKey: ["dashboard-marketplace-listings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("shop_listings")
        .select("*, shops(slug, name)")
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return data as MarketListing[];
    },
  });

  const triggerHaptic = async (style: ImpactStyle = ImpactStyle.Light) => {
    if (Capacitor.isNativePlatform()) {
      await Haptics.impact({ style });
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    triggerHaptic(ImpactStyle.Medium);
    await queryClient.invalidateQueries({ queryKey: ["dashboard-marketplace-listings"] });
    setTimeout(() => setIsRefreshing(false), 800);
  };

  const filtered = useMemo(() => {
    if (!listings) return [];
    let result = listings.filter((l) => {
      const matchesSearch = l.card_name.toLowerCase().includes(search.toLowerCase());
      const matchesGame = gameFilter === "all" || l.game === gameFilter;
      const matchesPrice = l.price >= priceRange[0] && l.price <= priceRange[1];
      const matchesCondition = selectedConditions.length === 0 || selectedConditions.includes(l.condition.replace("_", " "));
      
      return matchesSearch && matchesGame && matchesPrice && matchesCondition;
    });

    return result.sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [listings, search, gameFilter, sortBy, priceRange, selectedConditions]);

  const trendingListings = useMemo(() => {
    if (!listings) return [];
    return [...listings].sort((a, b) => b.price - a.price).slice(0, 5);
  }, [listings]);

  const handleContact = (listing: MarketListing) => {
    if (!user) {
      toast({ title: "Please sign in", variant: "destructive" });
      return;
    }
    navigate(`/inquiry/${listing.id}`);
  };

  const toggleCondition = (condition: string) => {
    triggerHaptic(ImpactStyle.Light);
    setSelectedConditions(prev => 
      prev.includes(condition) ? prev.filter(c => c !== condition) : [...prev, condition]
    );
  };

  const activeFiltersCount = (priceRange[0] > 0 || priceRange[1] < 1000 ? 1 : 0) + selectedConditions.length;

  const handleGameFilterChange = (id: string) => {
    triggerHaptic(ImpactStyle.Light);
    setGameFilter(id);
  };

  return (
    <div className="flex flex-col animate-in fade-in duration-700 min-h-full">
      {/* Pull-to-refresh indicator */}
      <div className={cn(
        "flex justify-center transition-all duration-500 overflow-hidden bg-primary/5",
        isRefreshing ? "h-14 opacity-100" : "h-0 opacity-0"
      )}>
        <div className="flex items-center gap-2 text-primary">
          <RefreshCcw className="h-4 w-4 animate-spin" />
          <span className="text-[10px] font-black uppercase tracking-[0.3em]">Vault Syncing</span>
        </div>
      </div>

      <div className="relative pt-2 pb-6 px-1 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <h1 className="text-4xl font-black tracking-tighter italic">Discover</h1>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
              <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em]">Community Feed</p>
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
            
            <Drawer open={isFilterDrawerOpen} onOpenChange={setIsFilterDrawerOpen}>
              <DrawerTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-11 w-11 rounded-2xl bg-muted/30 border border-white/5 shadow-inner active:scale-90 transition-transform relative"
                  onClick={() => triggerHaptic()}
                >
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  {activeFiltersCount > 0 && (
                    <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-primary" />
                  )}
                </Button>
              </DrawerTrigger>
              <DrawerContent className="rounded-t-[3.5rem] bg-background/95 backdrop-blur-3xl border-white/10 ring-1 ring-white/10">
                <div className="mx-auto mt-4 h-1.5 w-12 rounded-full bg-muted-foreground/20" />
                <DrawerHeader className="px-8 pt-8 text-left">
                  <DrawerTitle className="text-3xl font-black tracking-tighter">Filters</DrawerTitle>
                  <DrawerDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Refine your search results</DrawerDescription>
                </DrawerHeader>
                
                <div className="px-8 py-6 space-y-10 overflow-y-auto max-h-[60vh]">
                  {/* Price Range */}
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-black uppercase tracking-widest">Price Range</h3>
                      <span className="text-[11px] font-black text-primary bg-primary/10 px-2 py-1 rounded-lg">${priceRange[0]} — ${priceRange[1]}+</span>
                    </div>
                    <Slider
                      defaultValue={[0, 1000]}
                      max={1000}
                      step={10}
                      value={priceRange}
                      onValueChange={(val) => { triggerHaptic(); setPriceRange(val); }}
                      className="py-4"
                    />
                  </div>

                  {/* Condition */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-black uppercase tracking-widest">Condition</h3>
                    <div className="flex flex-wrap gap-2">
                      {CONDITIONS.map((c) => (
                        <button
                          key={c}
                          onClick={() => toggleCondition(c)}
                          className={cn(
                            "px-4 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-widest border transition-all active:scale-95",
                            selectedConditions.includes(c)
                              ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20"
                              : "bg-muted/40 text-muted-foreground/60 border-white/5"
                          )}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <DrawerFooter className="px-8 pb-10 flex-row gap-3">
                  <Button 
                    variant="outline" 
                    className="flex-1 h-14 rounded-2xl font-black uppercase tracking-widest text-[10px] border-white/10"
                    onClick={() => {
                      setPriceRange([0, 1000]);
                      setSelectedConditions([]);
                      triggerHaptic(ImpactStyle.Medium);
                    }}
                  >
                    Reset
                  </Button>
                  <Button 
                    className="flex-[2] h-14 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-primary/20"
                    onClick={() => { triggerHaptic(ImpactStyle.Heavy); setIsFilterDrawerOpen(false); }}
                  >
                    Apply Filters
                  </Button>
                </DrawerFooter>
              </DrawerContent>
            </Drawer>

            <Drawer open={isSortDrawerOpen} onOpenChange={setIsSortDrawerOpen}>
              <DrawerTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-11 w-11 rounded-2xl bg-muted/30 border border-white/5 shadow-inner active:scale-90 transition-transform"
                  onClick={() => triggerHaptic()}
                >
                  <ArrowDownUp className="h-4 w-4 text-primary" />
                </Button>
              </DrawerTrigger>
              <DrawerContent className="rounded-t-[3.5rem] bg-background/95 backdrop-blur-3xl border-white/10 ring-1 ring-white/10">
                <div className="mx-auto mt-4 h-1.5 w-12 rounded-full bg-muted-foreground/20" />
                <DrawerHeader className="px-8 pt-8 text-left">
                  <DrawerTitle className="text-3xl font-black tracking-tighter">Sort</DrawerTitle>
                  <DrawerDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Choose your browsing order</DrawerDescription>
                </DrawerHeader>
                <div className="p-8 space-y-3">
                  {[
                    { id: "newest", label: "Latest Arrivals", icon: Clock },
                    { id: "price-asc", label: "Lowest Price", icon: TrendingUp },
                    { id: "price-desc", label: "Highest Price", icon: Sparkles },
                  ].map((option) => (
                    <button
                      key={option.id}
                      onClick={() => {
                        triggerHaptic(ImpactStyle.Medium);
                        setSortBy(option.id);
                        setIsSortDrawerOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between rounded-[1.8rem] p-6 text-sm font-black tracking-tight transition-all active:scale-[0.96]",
                        sortBy === option.id 
                          ? "bg-primary text-primary-foreground shadow-2xl shadow-primary/40 scale-[1.02]" 
                          : "bg-muted/40 text-muted-foreground hover:bg-muted/60"
                      )}
                    >
                      <div className="flex items-center gap-4">
                        <option.icon className={cn("h-5 w-5", sortBy === option.id ? "text-white" : "text-primary")} />
                        <span className="uppercase tracking-widest text-[11px]">{option.label}</span>
                      </div>
                      {sortBy === option.id && <Check className="h-4 w-4" />}
                    </button>
                  ))}
                </div>
                <DrawerFooter className="px-8 pb-10">
                  <DrawerClose asChild>
                    <Button variant="secondary" className="rounded-2xl h-14 font-black uppercase tracking-widest text-[10px] border-white/5">Dismiss</Button>
                  </DrawerClose>
                </DrawerFooter>
              </DrawerContent>
            </Drawer>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/30 transition-colors group-focus-within:text-primary" />
          <Input 
            placeholder="Search the community Vault..." 
            className="pl-14 h-16 rounded-[2rem] bg-muted/20 border-white/5 focus-visible:ring-primary/20 focus-visible:border-primary/10 transition-all shadow-inner text-sm font-bold tracking-tight"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onFocus={() => triggerHaptic(ImpactStyle.Light)}
          />
        </div>

        {/* Categories sliding segmented control */}
        <div className="relative bg-muted/20 p-1.5 rounded-[2rem] border border-white/5 shadow-inner overflow-hidden">
          <div className="flex gap-1 overflow-x-auto scrollbar-none no-scrollbar">
            {DASHBOARD_GAMES.map((game) => (
              <button
                key={game.id}
                onClick={() => handleGameFilterChange(game.id)}
                className={cn(
                  "relative flex-1 flex items-center justify-center gap-2 px-6 py-3.5 rounded-[1.6rem] text-[10px] font-black uppercase tracking-[0.2em] transition-all whitespace-nowrap min-w-[90px]",
                  gameFilter === game.id 
                    ? "bg-background text-foreground shadow-2xl shadow-black/50 border border-white/5 scale-100 z-10" 
                    : "text-muted-foreground/40 hover:text-muted-foreground active:scale-95 scale-95"
                )}
              >
                <span className="text-lg">{game.icon}</span>
                {game.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-12 pb-12">
        {/* Horizontal Trending Section */}
        {!search && gameFilter === "all" && trendingListings.length > 0 && (
          <section className="space-y-5 px-1">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-amber-500/10 flex items-center justify-center shadow-inner">
                  <Sparkles className="h-5 w-5 text-amber-500 fill-amber-500/20" />
                </div>
                <h2 className="text-2xl font-black tracking-tighter italic">Trending</h2>
              </div>
              <button className="h-10 w-10 rounded-full bg-muted/30 flex items-center justify-center active:scale-90 transition-transform">
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>
            <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-none no-scrollbar -mx-1 px-2 py-1">
              {trendingListings.map((listing) => (
                <div 
                  key={listing.id} 
                  className="w-[180px] shrink-0 group"
                  onClick={() => {
                    triggerHaptic(ImpactStyle.Medium);
                    navigate(`/marketplace/card/${listing.id}`);
                  }}
                >
                  <div className="relative aspect-[2.5/3.5] rounded-[2.5rem] overflow-hidden bg-muted shadow-2xl transition-all duration-700 group-active:scale-[0.94] ring-1 ring-white/10 group-hover:shadow-primary/20">
                    <img 
                      src={listing.card_image_url || "/placeholder.svg"} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" 
                      alt="" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />
                    <div className="absolute top-4 right-4">
                      <div className="h-8 w-8 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/10">
                        <Heart className="h-4 w-4 text-white/60" />
                      </div>
                    </div>
                    <div className="absolute bottom-5 left-5 right-5">
                      <p className="text-[12px] font-black text-white truncate mb-1.5 leading-none tracking-tight">{listing.card_name}</p>
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-black text-emerald-400 leading-none tracking-tighter">${listing.price.toFixed(2)}</p>
                        <span className="text-[8px] font-black text-white/40 uppercase tracking-widest">{listing.game.toUpperCase()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Main Feed */}
        <section className="space-y-8 px-1">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center shadow-inner">
                <ShoppingBag className="h-5 w-5 text-primary" />
              </div>
              <h2 className="text-2xl font-black tracking-tighter italic">
                {search ? "Results" : "Discover"}
              </h2>
            </div>
            {filtered.length > 0 && (
              <span className="text-[10px] font-black text-muted-foreground/30 uppercase tracking-[0.3em]">{filtered.length} found</span>
            )}
          </div>

          {isLoading || isFetching && !isRefreshing ? (
            <div className="grid grid-cols-2 gap-5 px-1">
              {Array.from({ length: 6 }).map((_, i) => (
                <ListingSkeleton key={i} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center gap-8 animate-in fade-in zoom-in duration-700 px-8">
              <div className="relative">
                <div className="absolute -inset-8 bg-primary/5 rounded-full blur-3xl animate-pulse" />
                <div className="h-32 w-32 rounded-[3.5rem] bg-muted/20 flex items-center justify-center ring-1 ring-white/10 shadow-[0_30px_60px_-12px_rgba(0,0,0,0.5)] relative">
                  <X className="h-12 w-12 text-muted-foreground/20" />
                </div>
              </div>
              <div className="space-y-3">
                <h3 className="text-3xl font-black tracking-tighter italic opacity-80">No matches</h3>
                <p className="text-[11px] font-bold text-muted-foreground/60 max-w-[240px] leading-relaxed uppercase tracking-widest">
                  Try adjusting your filters or expanding your search range.
                </p>
              </div>
              <Button 
                variant="secondary" 
                size="sm" 
                onClick={() => { 
                  setSearch(""); 
                  setGameFilter("all"); 
                  setPriceRange([0, 1000]); 
                  setSelectedConditions([]);
                  triggerHaptic(ImpactStyle.Medium); 
                }}
                className="rounded-[1.8rem] h-16 w-full font-black uppercase tracking-[0.2em] text-[10px] shadow-2xl active:scale-95 transition-all border border-white/5"
              >
                Reset All
              </Button>
            </div>
          ) : (
            <div className="space-y-16">
              <div className="grid grid-cols-2 gap-5 px-1">
                {filtered.map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    isOwn={listing.user_id === user?.id}
                    onContact={handleContact}
                  />
                ))}
              </div>
              
              <div className="flex flex-col items-center py-16 gap-8">
                <div className="flex items-center gap-6 w-full opacity-20">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent to-muted-foreground" />
                  <p className="text-[10px] font-black uppercase tracking-[0.6em] whitespace-nowrap">The End</p>
                  <div className="h-px flex-1 bg-gradient-to-l from-transparent to-muted-foreground" />
                </div>
                <Button 
                  variant="ghost" 
                  className="rounded-[2rem] h-16 w-full border border-white/5 bg-muted/10 font-black uppercase tracking-[0.3em] text-[10px] text-primary flex items-center justify-center gap-4 active:scale-95 transition-all shadow-lg"
                  onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); triggerHaptic(ImpactStyle.Medium); }}
                >
                  <ArrowRight className="h-5 w-5 -rotate-90" />
                  Jump to top
                </Button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default DashboardMarketplace;
