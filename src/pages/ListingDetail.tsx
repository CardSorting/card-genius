import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  ShoppingCart,
  Store,
  Loader2,
  Shield,
  Truck,
  Clock,
  ChevronRight,
  Tag,
  Eye,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";
import SeoHead from "@/components/SeoHead";
import ListingCard, { type MarketListing } from "@/components/marketplace/ListingCard";

const GAME_LABELS: Record<string, string> = {
  mtg: "Magic: The Gathering",
  yugioh: "Yu-Gi-Oh!",
  pokemon: "Pokémon",
  onepiece: "One Piece",
};

const CONDITION_LABELS: Record<string, string> = {
  near_mint: "Near Mint",
  lightly_played: "Lightly Played",
  moderately_played: "Moderately Played",
  heavily_played: "Heavily Played",
  damaged: "Damaged",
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

  // Related listings: same game, exclude current
  const { data: relatedListings } = useQuery({
    queryKey: ["related-listings", listing?.game, listing?.id],
    queryFn: async () => {
      // First try same set
      const { data: sameSet } = await supabase
        .from("shop_listings")
        .select("*, shops(slug, name)")
        .eq("status", "active")
        .eq("game", listing!.game)
        .neq("id", listing!.id)
        .order("created_at", { ascending: false })
        .limit(12);

      return (sameSet || []) as MarketListing[];
    },
    enabled: !!listing,
  });

  // Split related: same set first, then same game
  const sameSetListings = relatedListings?.filter(
    (l) => l.card_set && listing?.card_set && l.card_set === listing.card_set
  ).slice(0, 4) || [];

  const moreFromGame = relatedListings?.filter(
    (l) => !sameSetListings.find((s) => s.id === l.id)
  ).slice(0, 4) || [];

  const handleBuy = async (target?: MarketListing) => {
    const item = target || listing;
    if (!item) return;
    if (!user) {
      toast({ title: "Please sign in to purchase cards", variant: "destructive" });
      return;
    }
    if (item.user_id === user.id) {
      toast({ title: "You can't buy your own listing", variant: "destructive" });
      return;
    }
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: { listing_id: item.id },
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

  const conditionLabel = CONDITION_LABELS[listing.condition] || listing.condition.replace("_", " ");
  const timeAgo = getTimeAgo(listing.created_at);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SeoHead
        title={`${listing.card_name} — $${listing.price.toFixed(2)} | PlayMoreTCG`}
        description={`Buy ${listing.card_name}${listing.card_set ? ` (${listing.card_set})` : ""} in ${conditionLabel} condition for $${listing.price.toFixed(2)} on PlayMoreTCG.`}
        ogImage={listing.card_image_url || undefined}
        ogUrl={`https://scan-craft-deck.lovable.app/marketplace/card/${listing.id}`}
      />
      <PublicNavbar />

      <main className="flex-1 px-4 py-6 sm:px-6 max-w-6xl mx-auto w-full">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-muted-foreground mb-5 overflow-x-auto">
          <Link to="/" className="hover:text-foreground transition-colors shrink-0">Marketplace</Link>
          <ChevronRight className="h-3 w-3 shrink-0" />
          <Link to={`/marketplace/${listing.game}`} className="hover:text-foreground transition-colors shrink-0">
            {GAME_LABELS[listing.game] || listing.game}
          </Link>
          {listing.shops && (
            <>
              <ChevronRight className="h-3 w-3 shrink-0" />
              <Link to={`/shop/${listing.shops.slug}`} className="hover:text-foreground transition-colors shrink-0">
                {listing.shops.name}
              </Link>
            </>
          )}
          <ChevronRight className="h-3 w-3 shrink-0" />
          <span className="text-foreground font-medium truncate">{listing.card_name}</span>
        </nav>

        {/* Main Product Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Image Column */}
          <div className="lg:col-span-2 flex flex-col items-center gap-4">
            <div className="relative w-full max-w-[360px] rounded-2xl overflow-hidden bg-muted/20 border border-border/50 shadow-lg">
              <img
                src={listing.card_image_url || "/placeholder.svg"}
                alt={listing.card_name}
                className="w-full aspect-[2.5/3.5] object-contain p-2"
              />
              <Badge className="absolute top-3 left-3 text-[8px] font-black uppercase shadow-md">
                {GAME_LABELS[listing.game] || listing.game}
              </Badge>
            </div>
            {/* Trust signals */}
            <div className="grid grid-cols-3 gap-2 w-full max-w-[360px]">
              {[
                { icon: Shield, label: "Buyer Protection" },
                { icon: Truck, label: "Fast Shipping" },
                { icon: Eye, label: "Verified Listing" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex flex-col items-center gap-1 p-2.5 rounded-lg bg-muted/30 border border-border/40">
                  <Icon className="h-3.5 w-3.5 text-primary" />
                  <span className="text-[8px] font-bold text-muted-foreground text-center leading-tight">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Details Column */}
          <div className="lg:col-span-3 space-y-5">
            {/* Title & Meta */}
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">{listing.card_name}</h1>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                {listing.card_set && (
                  <Badge variant="outline" className="text-[9px] font-bold">
                    <Tag className="h-2.5 w-2.5 mr-1" />
                    {listing.card_set}
                  </Badge>
                )}
                {listing.card_number && (
                  <Badge variant="outline" className="text-[9px]">#{listing.card_number}</Badge>
                )}
                {listing.rarity && (
                  <Badge variant="secondary" className="text-[9px] font-bold">{listing.rarity}</Badge>
                )}
                <span className="text-[9px] text-muted-foreground flex items-center gap-1">
                  <Clock className="h-2.5 w-2.5" /> Listed {timeAgo}
                </span>
              </div>
            </div>

            {/* Price & Buy Card */}
            <Card className="border-primary/20 shadow-md">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-0.5">Price</p>
                    <p className="text-4xl font-black text-primary tracking-tight">${listing.price.toFixed(2)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-0.5">Condition</p>
                    <Badge variant="outline" className="text-xs font-bold capitalize">{conditionLabel}</Badge>
                  </div>
                </div>

                <Separator />

                <Button
                  className="w-full h-12 text-sm font-black"
                  size="lg"
                  onClick={() => handleBuy()}
                  disabled={listing.user_id === user?.id}
                >
                  {listing.user_id === user?.id ? "Your listing" : (
                    <>
                      <ShoppingCart className="mr-2 h-4 w-4" /> Buy Now — ${listing.price.toFixed(2)}
                    </>
                  )}
                </Button>

                {!user && (
                  <p className="text-[10px] text-center text-muted-foreground">
                    <Link to="/auth" className="text-primary font-bold hover:underline">Sign in</Link> to purchase this card
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Seller Notes */}
            {listing.notes && (
              <Card>
                <CardContent className="p-4">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-2">Seller Notes</p>
                  <p className="text-sm text-foreground/80 leading-relaxed">{listing.notes}</p>
                </CardContent>
              </Card>
            )}

            {/* Shop Card */}
            {listing.shops && (
              <Link
                to={`/shop/${listing.shops.slug}`}
                className="flex items-center gap-4 p-4 rounded-xl border border-border/60 hover:border-primary/30 hover:bg-muted/30 transition-all group"
              >
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/15 transition-colors">
                  <Store className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-black group-hover:text-primary transition-colors">{listing.shops.name}</p>
                  <p className="text-[10px] text-muted-foreground">View all cards from this seller →</p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </Link>
            )}
          </div>
        </div>

        {/* Related Listings */}
        {sameSetListings.length > 0 && (
          <section className="mt-12">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-black tracking-tight">More from {listing.card_set}</h2>
              <Link
                to={`/marketplace/${listing.game}`}
                className="text-xs font-bold text-primary hover:underline"
              >
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {sameSetListings.map((l) => (
                <ListingCard
                  key={l.id}
                  listing={l}
                  isOwn={l.user_id === user?.id}
                  onBuy={(item) => handleBuy(item)}
                />
              ))}
            </div>
          </section>
        )}

        {moreFromGame.length > 0 && (
          <section className="mt-10 mb-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-black tracking-tight">
                More {GAME_LABELS[listing.game] || listing.game} Cards
              </h2>
              <Link
                to={`/marketplace/${listing.game}`}
                className="text-xs font-bold text-primary hover:underline"
              >
                Browse All →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {moreFromGame.map((l) => (
                <ListingCard
                  key={l.id}
                  listing={l}
                  isOwn={l.user_id === user?.id}
                  onBuy={(item) => handleBuy(item)}
                />
              ))}
            </div>
          </section>
        )}
      </main>
      <PublicFooter />
    </div>
  );
};

function getTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

export default ListingDetail;
