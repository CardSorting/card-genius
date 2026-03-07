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
  Heart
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

const ListingSkeleton = () => (
  <div className="flex flex-col gap-2 animate-pulse">
    <div className="aspect-[2.5/3.5] rounded-[2rem] bg-muted/40 w-full" />
    <div className="space-y-2 px-2">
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
  const [isRefreshing, setIsRefreshing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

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
      return matchesSearch && matchesGame;
    });

    return result.sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [listings, search, gameFilter, sortBy]);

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

  const handleGameFilterChange = (id: string) => {
    triggerHaptic(ImpactStyle.Light);
    setGameFilter(id);
  };

  return (
    <div className="flex flex-col animate-in fade-in duration-700 min-h-full">
      {/* Pull-to-refresh indicator */}
      <div className={cn(
        "flex justify-center transition-all duration-500 overflow-hidden bg-primary/5 border-b border-primary/10",
        isRefreshing ? "h-12 opacity-100" : "h-0 opacity-0"
      )}>
        <div className="flex items-center gap-2 text-primary">
          <RefreshCcw className="h-4 w-4 animate-spin" />
          <span className="text-[10px] font-black uppercase tracking-widest">Refreshing Market</span>
        </div>
      </div>

      {/* Hero Search Section */}
      <div className="relative pt-2 pb-6 px-1 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <h1 className="text-3xl font-black tracking-tight leading-none bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent">
              Market
            </h1>
            <div className="flex items-center gap-1.5 mt-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em]">
                {listings?.length || 0} active items
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-10 w-10 rounded-2xl bg-muted/30 border border-white/5 shadow-inner active:scale-90 transition-transform"
              onClick={handleRefresh}
            >
              <RefreshCcw className={cn("h-4 w-4 text-muted-foreground", isRefreshing && "animate-spin")} />
            </Button>
            
            <Drawer open={isSortDrawerOpen} onOpenChange={setIsSortDrawerOpen}>
              <DrawerTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-10 w-10 rounded-2xl bg-muted/30 border border-white/5 shadow-inner active:scale-90 transition-transform"
                  onClick={() => triggerHaptic()}
                >
                  <ArrowDownUp className="h-4 w-4 text-primary" />
                </Button>
              </DrawerTrigger>
              <DrawerContent className="rounded-t-[3rem] border-white/5 bg-background/95 backdrop-blur-3xl ring-1 ring-white/10">
                <div className="mx-auto mt-4 h-1.5 w-12 rounded-full bg-muted-foreground/20" />
                <DrawerHeader className="text-left px-8 pb-2 pt-8">
                  <DrawerTitle className="text-2xl font-black tracking-tight">Sort Market</DrawerTitle>
                  <DrawerDescription className="text-sm font-medium text-muted-foreground">Reorder listings by price or date.</DrawerDescription>
                </DrawerHeader>
                <div className="p-8 pt-4 space-y-3">
                  {[
                    { id: "newest", label: "Latest Arrivals", icon: Clock },
                    { id: "price-asc", label: "Lowest Price First", icon: TrendingUp },
                    { id: "price-desc", label: "Highest Price First", icon: Sparkles },
                  ].map((option) => (
                    <button
                      key={option.id}
                      onClick={() => {
                        triggerHaptic(ImpactStyle.Medium);
                        setSortBy(option.id);
                        setIsSortDrawerOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between rounded-[1.5rem] p-5 text-sm font-black tracking-tight transition-all active:scale-[0.96]",
                        sortBy === option.id 
                          ? "bg-primary text-primary-foreground shadow-[0_10px_25px_rgba(59,130,246,0.4)]" 
                          : "bg-muted/40 text-muted-foreground hover:bg-muted/60"
                      )}
                    >
                      <div className="flex items-center gap-4">
                        <option.icon className="h-5 w-5" />
                        {option.label}
                      </div>
                      {sortBy === option.id && <div className="h-2 w-2 rounded-full bg-white shadow-[0_0_10px_white]" />}
                    </button>
                  ))}
                </div>
                <DrawerFooter className="px-8 pb-10">
                  <DrawerClose asChild>
                    <Button variant="secondary" className="rounded-2xl h-14 font-black uppercase tracking-widest text-xs border border-white/5">Dismiss</Button>
                  </DrawerClose>
                </DrawerFooter>
              </DrawerContent>
            </Drawer>
          </div>
        </div>

        {/* Categories sliding segmented control */}
        <div className="relative bg-muted/20 p-1.5 rounded-[1.5rem] border border-white/5 shadow-inner">
          <div className="flex gap-1 overflow-x-auto scrollbar-none no-scrollbar">
            {DASHBOARD_GAMES.map((game) => (
              <button
                key={game.id}
                onClick={() => handleGameFilterChange(game.id)}
                className={cn(
                  "relative flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-[1.2rem] text-[11px] font-black uppercase tracking-widest transition-all whitespace-nowrap min-w-[80px]",
                  gameFilter === game.id 
                    ? "bg-card text-foreground shadow-[0_4px_12px_rgba(0,0,0,0.2)] border border-white/5 scale-100" 
                    : "text-muted-foreground/50 hover:text-muted-foreground/80 active:scale-95 scale-95"
                )}
              >
                <span className="text-sm">{game.icon}</span>
                {game.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40 transition-colors group-focus-within:text-primary" />
          <Input 
            placeholder="Search thousands of cards..." 
            className="pl-12 h-14 rounded-[1.5rem] bg-muted/20 border-white/5 focus-visible:ring-primary/30 focus-visible:border-primary/20 transition-all shadow-inner text-sm font-medium"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onFocus={() => triggerHaptic(ImpactStyle.Light)}
          />
        </div>
      </div>

      <div className="space-y-10">
        {/* Horizontal Trending Section */}
        {!search && gameFilter === "all" && trendingListings.length > 0 && (
          <section className="space-y-4 px-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-xl bg-amber-500/10 flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-amber-500 fill-amber-500/20" />
                </div>
                <h2 className="text-xl font-black tracking-tight">Trending</h2>
              </div>
              <button className="h-8 w-8 rounded-full bg-muted/30 flex items-center justify-center active:scale-90 transition-transform">
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none no-scrollbar -mx-1 px-1 py-1">
              {trendingListings.map((listing) => (
                <div 
                  key={listing.id} 
                  className="w-[160px] shrink-0 group"
                  onClick={() => {
                    triggerHaptic(ImpactStyle.Light);
                    navigate(`/marketplace/card/${listing.id}`);
                  }}
                >
                  <div className="relative aspect-[2.5/3.5] rounded-[2rem] overflow-hidden bg-muted shadow-lg transition-transform duration-500 group-active:scale-95 ring-1 ring-white/5">
                    <img 
                      src={listing.card_image_url || "/placeholder.svg"} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" 
                      alt="" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                    <div className="absolute top-3 right-3">
                      <Heart className="h-4 w-4 text-white/40" />
                    </div>
                    <div className="absolute bottom-4 left-4 right-4">
                      <p className="text-[11px] font-black text-white truncate mb-1 leading-none tracking-tight">{listing.card_name}</p>
                      <p className="text-sm font-black text-emerald-400 leading-none tracking-tighter">${listing.price.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Feed Feed */}
        <section className="space-y-6 px-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center">
                <ShoppingBag className="h-4 w-4 text-primary" />
              </div>
              <h2 className="text-xl font-black tracking-tight uppercase">
                {search ? "Results" : gameFilter === "all" ? "Discover" : gameFilter.toUpperCase()}
              </h2>
            </div>
            {filtered.length > 0 && (
              <span className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-widest">{filtered.length} found</span>
            )}
          </div>

          {isLoading || isFetching && !isRefreshing ? (
            <div className="grid grid-cols-2 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <ListingSkeleton key={i} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center gap-6 animate-in fade-in zoom-in duration-700 px-8">
              <div className="relative">
                <div className="absolute -inset-4 bg-primary/10 rounded-full blur-3xl animate-pulse" />
                <div className="h-28 w-28 rounded-[3rem] bg-muted/20 flex items-center justify-center ring-1 ring-white/10 shadow-2xl relative">
                  <ShoppingBag className="h-12 w-12 text-muted-foreground/20" />
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black tracking-tight italic">Market Quiet</h3>
                <p className="text-xs font-medium text-muted-foreground max-w-[220px] leading-relaxed">
                  No cards found for this selection. Try broading your horizon or changing categories.
                </p>
              </div>
              <Button 
                variant="secondary" 
                size="sm" 
                onClick={() => { setSearch(""); setGameFilter("all"); triggerHaptic(ImpactStyle.Medium); }}
                className="rounded-[1.5rem] h-14 w-full font-black uppercase tracking-[0.2em] text-[10px] shadow-lg active:scale-95 transition-all"
              >
                Reset Market
              </Button>
            </div>
          ) : (
            <div className="space-y-12">
              <div className="grid grid-cols-2 gap-4">
                {filtered.map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    isOwn={listing.user_id === user?.id}
                    onContact={handleContact}
                  />
                ))}
              </div>
              
              {/* List End Hint */}
              <div className="flex flex-col items-center py-16 gap-6">
                <div className="flex items-center gap-4 w-full">
                  <div className="h-px flex-1 bg-white/5" />
                  <p className="text-[9px] font-black uppercase tracking-[0.5em] text-muted-foreground/30 whitespace-nowrap">End of the Vault</p>
                  <div className="h-px flex-1 bg-white/5" />
                </div>
                <Button 
                  variant="ghost" 
                  className="rounded-[1.5rem] h-14 w-full border border-white/5 bg-muted/10 font-black uppercase tracking-widest text-[10px] text-primary flex items-center justify-center gap-3 active:scale-95 transition-all"
                  onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); triggerHaptic(ImpactStyle.Medium); }}
                >
                  <ArrowRight className="h-4 w-4 -rotate-90" />
                  Back to top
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
