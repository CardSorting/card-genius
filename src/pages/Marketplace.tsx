import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Store, ShoppingCart, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";
import SeoHead from "@/components/SeoHead";

type MarketListing = {
  id: string;
  shop_id: string;
  price: number;
  condition: string;
  notes: string | null;
  game: string;
  card_name: string;
  card_image_url: string | null;
  card_set: string | null;
  card_number: string | null;
  rarity: string | null;
  created_at: string;
  user_id: string;
  shops: { slug: string; name: string } | null;
};

const GAME_LABELS: Record<string, string> = {
  mtg: "Magic: The Gathering",
  yugioh: "Yu-Gi-Oh!",
  pokemon: "Pokémon",
  onepiece: "One Piece",
};

const VALID_GAMES = ["mtg", "yugioh", "pokemon", "onepiece"];

const Marketplace = () => {
  const { game: gameParam } = useParams<{ game?: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const initialGameFilter = gameParam && VALID_GAMES.includes(gameParam) ? gameParam : "all";
  const [gameFilter, setGameFilter] = useState(initialGameFilter);
  const [sortBy, setSortBy] = useState("newest");

  const { data: listings, isLoading } = useQuery({
    queryKey: ["marketplace-listings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("shop_listings")
        .select("*, shops(slug, name)")
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return data as MarketListing[];
    },
  });

  const filtered = useMemo(() => {
    if (!listings) return [];
    let result = listings.filter((l) => {
      const matchesSearch = l.card_name.toLowerCase().includes(search.toLowerCase());
      const matchesGame = gameFilter === "all" || l.game === gameFilter;
      return matchesSearch && matchesGame;
    });

    result.sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return a.price - b.price;
        case "price-high":
          return b.price - a.price;
        case "name":
          return a.card_name.localeCompare(b.card_name);
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

    return result;
  }, [listings, search, gameFilter, sortBy]);

  const handleBuy = async (listing: MarketListing) => {
    if (!user) {
      toast({ title: "Please sign in to purchase cards", variant: "destructive" });
      return;
    }
    if (listing.user_id === user.id) {
      toast({ title: "You can't buy your own listing", variant: "destructive" });
      return;
    }

    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: { listing_id: listing.id },
      });
      if (error) throw error;
      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (e: any) {
      toast({ title: "Checkout failed", description: e.message, variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SeoHead
        title={gameFilter !== "all" ? `${GAME_LABELS[gameFilter]} Cards for Sale | PlayMoreTCG` : "Marketplace — Buy & Sell TCG Cards | PlayMoreTCG"}
        description={gameFilter !== "all" ? `Browse ${GAME_LABELS[gameFilter]} cards for sale on PlayMoreTCG. Find great deals from verified sellers.` : "Browse thousands of TCG cards for sale. Magic, Yu-Gi-Oh!, Pokémon & One Piece — all in one marketplace."}
        ogUrl={`https://scan-craft-deck.lovable.app${gameFilter !== "all" ? `/marketplace/${gameFilter}` : "/marketplace"}`}
      />
      <PublicNavbar />
      <main className="flex-1 px-4 py-8 sm:px-6 max-w-7xl mx-auto w-full space-y-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground transition-colors">Marketplace</Link>
          {gameFilter !== "all" && (
            <>
              <span>/</span>
              <span className="text-foreground font-medium">{GAME_LABELS[gameFilter] || gameFilter}</span>
            </>
          )}
        </nav>

        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">Marketplace</h1>
            <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-widest">
              {filtered.length} cards available
            </p>
          </div>
          {user && (
            <Link to="/dashboard/shop">
              <Button variant="outline" size="sm" className="h-9 text-[12px] font-bold">
                <Store className="mr-2 h-3.5 w-3.5" /> My Shop
              </Button>
            </Link>
          )}
        </div>

        {/* Game tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {[{ id: "all", label: "All Games" }, ...VALID_GAMES.map(g => ({ id: g, label: GAME_LABELS[g] || g }))].map((g) => (
            <Link
              key={g.id}
              to={g.id === "all" ? "/" : `/marketplace/${g.id}`}
              onClick={() => setGameFilter(g.id)}
              className={cn(
                "shrink-0 rounded-full px-4 py-1.5 text-xs font-bold border transition-colors",
                gameFilter === g.id
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-muted/50 text-muted-foreground border-border hover:text-foreground"
              )}
            >
              {g.label}
            </Link>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search cards…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9"
            />
          </div>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-36 h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="price-low">Price: Low → High</SelectItem>
              <SelectItem value="price-high">Price: High → Low</SelectItem>
              <SelectItem value="name">Name A–Z</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="mb-6 rounded-3xl bg-muted/30 p-8 ring-1 ring-border shadow-inner">
              <ShoppingCart className="h-10 w-10 text-muted-foreground/40" />
            </div>
            <h3 className="text-xl font-black tracking-tight mb-2">No listings found</h3>
            <p className="text-xs text-muted-foreground max-w-[240px]">
              {listings?.length === 0
                ? "The marketplace is empty. Be the first to list a card!"
                : "Try adjusting your filters."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {filtered.map((listing) => (
              <Card key={listing.id} className="group overflow-hidden hover:shadow-lg transition-shadow">
                <Link to={`/marketplace/card/${listing.id}`}>
                  <div className="relative">
                    <img
                      src={listing.card_image_url || "/placeholder.svg"}
                      alt={listing.card_name}
                      className="w-full aspect-[2.5/3.5] object-cover"
                      loading="lazy"
                    />
                    <Badge className="absolute top-2 left-2 text-[8px] font-black uppercase bg-background/80 text-foreground backdrop-blur-sm">
                      {listing.game}
                    </Badge>
                  </div>
                </Link>
                <CardContent className="p-3 space-y-2">
                  <Link to={`/marketplace/card/${listing.id}`}>
                    <h4 className="text-xs font-bold truncate hover:text-primary transition-colors">{listing.card_name}</h4>
                  </Link>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] text-muted-foreground">{listing.card_set}</span>
                    {listing.rarity && (
                      <Badge variant="outline" className="text-[8px] px-1 py-0">{listing.rarity}</Badge>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-black text-primary">${listing.price.toFixed(2)}</span>
                    <span className="text-[9px] text-muted-foreground capitalize">{listing.condition.replace("_", " ")}</span>
                  </div>
                  {listing.shops && (
                    <Link
                      to={`/shop/${listing.shops.slug}`}
                      className="text-[10px] font-bold text-muted-foreground hover:text-primary transition-colors flex items-center gap-1"
                    >
                      <Store className="h-2.5 w-2.5" /> {listing.shops.name}
                    </Link>
                  )}
                  <Button
                    className="w-full h-8 text-[11px] font-bold"
                    onClick={() => handleBuy(listing)}
                    disabled={listing.user_id === user?.id}
                  >
                    {listing.user_id === user?.id ? "Your listing" : (
                      <>
                        <ShoppingCart className="mr-1.5 h-3 w-3" /> Buy Now
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
};

export default Marketplace;
