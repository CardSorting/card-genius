import { useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Store, ShoppingCart, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";

type ShopData = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  banner_url: string | null;
};

type Listing = {
  id: string;
  price: number;
  condition: string;
  notes: string | null;
  game: string;
  card_name: string;
  card_image_url: string | null;
  card_set: string | null;
  card_number: string | null;
  rarity: string | null;
  user_id: string;
};

const PublicShop = () => {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const [search, setSearch] = useState("");

  const { data: shop, isLoading: shopLoading } = useQuery({
    queryKey: ["public-shop", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("shops")
        .select("*")
        .eq("slug", slug!)
        .eq("is_active", true)
        .single();
      if (error) throw error;
      return data as ShopData;
    },
    enabled: !!slug,
  });

  const { data: listings, isLoading: listingsLoading } = useQuery({
    queryKey: ["public-shop-listings", shop?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("shop_listings")
        .select("*")
        .eq("shop_id", shop!.id)
        .eq("status", "active")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Listing[];
    },
    enabled: !!shop,
  });

  const filtered = useMemo(() => {
    if (!listings) return [];
    return listings.filter((l) => l.card_name.toLowerCase().includes(search.toLowerCase()));
  }, [listings, search]);

  const handleBuy = async (listing: Listing) => {
    if (!user) {
      toast({ title: "Please sign in to purchase cards", variant: "destructive" });
      return;
    }
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: { listing_id: listing.id },
      });
      if (error) throw error;
      if (data?.url) window.location.href = data.url;
    } catch (e: any) {
      toast({ title: "Checkout failed", description: e.message, variant: "destructive" });
    }
  };

  if (shopLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="min-h-screen bg-background">
        <PublicNavbar />
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <Store className="h-12 w-12 text-muted-foreground/30 mb-4" />
          <h1 className="text-2xl font-black mb-2">Shop not found</h1>
          <p className="text-muted-foreground">This shop doesn't exist or has been deactivated.</p>
        </div>
        <PublicFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <PublicNavbar />
      <main className="flex-1 px-4 py-8 sm:px-6 max-w-7xl mx-auto w-full">
        {/* Shop Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Store className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{shop.name}</h1>
              <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-widest">
                {filtered.length} cards for sale
              </p>
            </div>
          </div>
          {shop.description && (
            <p className="text-sm text-muted-foreground mt-2 max-w-2xl">{shop.description}</p>
          )}
        </div>

        {/* Search */}
        <div className="relative mb-6 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search this shop…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9"
          />
        </div>

        {/* Listings */}
        {listingsLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingCart className="h-10 w-10 text-muted-foreground/40 mx-auto mb-4" />
            <p className="text-muted-foreground">No cards listed in this shop yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {filtered.map((listing) => (
              <Card key={listing.id} className="group overflow-hidden hover:shadow-lg transition-shadow">
                <Link to={`/shop/${slug}/card/${listing.id}`}>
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
                  <Link to={`/shop/${slug}/card/${listing.id}`}>
                    <h4 className="text-xs font-bold truncate hover:text-primary transition-colors">{listing.card_name}</h4>
                  </Link>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-black text-primary">${listing.price.toFixed(2)}</span>
                    <span className="text-[9px] text-muted-foreground capitalize">{listing.condition.replace("_", " ")}</span>
                  </div>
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

export default PublicShop;
