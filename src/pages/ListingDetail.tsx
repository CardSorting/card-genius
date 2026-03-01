import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, ShoppingCart, Store, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";
import SeoHead from "@/components/SeoHead";

const GAME_LABELS: Record<string, string> = {
  mtg: "Magic: The Gathering",
  yugioh: "Yu-Gi-Oh!",
  pokemon: "Pokémon",
  onepiece: "One Piece",
};

const ListingDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: listing, isLoading } = useQuery({
    queryKey: ["listing-detail", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("shop_listings")
        .select("*, shops(slug, name)")
        .eq("id", id!)
        .eq("status", "active")
        .single();
      if (error) throw error;
      return data as any;
    },
    enabled: !!id,
  });

  const handleBuy = async () => {
    if (!listing) return;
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
      if (data?.url) window.location.href = data.url;
    } catch (e: any) {
      toast({ title: "Checkout failed", description: e.message, variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-background">
        <PublicNavbar />
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <ShoppingCart className="h-12 w-12 text-muted-foreground/30 mb-4" />
          <h1 className="text-2xl font-black mb-2">Listing not found</h1>
          <p className="text-muted-foreground">This card listing doesn't exist or has been sold.</p>
          <Link to="/">
            <Button variant="outline" className="mt-6">Back to Marketplace</Button>
          </Link>
        </div>
        <PublicFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SeoHead
        title={`${listing.card_name} — $${listing.price.toFixed(2)} | PlayMoreTCG`}
        description={`Buy ${listing.card_name}${listing.card_set ? ` (${listing.card_set})` : ""} in ${listing.condition.replace("_", " ")} condition for $${listing.price.toFixed(2)} on PlayMoreTCG.`}
        ogImage={listing.card_image_url || undefined}
        ogUrl={`https://scan-craft-deck.lovable.app/marketplace/card/${listing.id}`}
      />
      <PublicNavbar />
      <main className="flex-1 px-4 py-8 sm:px-6 max-w-5xl mx-auto w-full">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-muted-foreground mb-6">
          <Link to="/" className="hover:text-foreground transition-colors">Marketplace</Link>
          <span>/</span>
          <Link to={`/marketplace/${listing.game}`} className="hover:text-foreground transition-colors">
            {GAME_LABELS[listing.game] || listing.game}
          </Link>
          {listing.shops && (
            <>
              <span>/</span>
              <Link to={`/shop/${listing.shops.slug}`} className="hover:text-foreground transition-colors">
                {listing.shops.name}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-foreground font-medium truncate max-w-[150px]">{listing.card_name}</span>
        </nav>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Card Image */}
          <div className="flex justify-center">
            <img
              src={listing.card_image_url || "/placeholder.svg"}
              alt={listing.card_name}
              className="w-full max-w-[340px] rounded-xl shadow-lg object-contain"
            />
          </div>

          {/* Card Details */}
          <div className="space-y-6">
            <div>
              <Badge className="text-[9px] font-black uppercase mb-2">
                {GAME_LABELS[listing.game] || listing.game}
              </Badge>
              <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{listing.card_name}</h1>
              <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                {listing.card_set && <span>{listing.card_set}</span>}
                {listing.card_number && <span>#{listing.card_number}</span>}
                {listing.rarity && <Badge variant="outline" className="text-[9px]">{listing.rarity}</Badge>}
              </div>
            </div>

            <Card>
              <CardContent className="p-5 space-y-4">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Price</p>
                    <p className="text-3xl font-black text-primary">${listing.price.toFixed(2)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Condition</p>
                    <p className="text-sm font-bold capitalize">{listing.condition.replace("_", " ")}</p>
                  </div>
                </div>

                {listing.notes && (
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium mb-1">Seller Notes</p>
                    <p className="text-sm text-muted-foreground">{listing.notes}</p>
                  </div>
                )}

                <Button
                  className="w-full h-11 font-bold"
                  onClick={handleBuy}
                  disabled={listing.user_id === user?.id}
                >
                  {listing.user_id === user?.id ? "Your listing" : (
                    <>
                      <ShoppingCart className="mr-2 h-4 w-4" /> Buy Now — ${listing.price.toFixed(2)}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {listing.shops && (
              <Link
                to={`/shop/${listing.shops.slug}`}
                className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Store className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-bold">{listing.shops.name}</p>
                  <p className="text-xs text-muted-foreground">View all cards from this shop</p>
                </div>
              </Link>
            )}
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
};

export default ListingDetail;
