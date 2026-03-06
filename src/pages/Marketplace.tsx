import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Loader2, MessageSquare, TrendingUp, Clock, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";
import SeoHead from "@/components/SeoHead";
import GameCategoryCards from "@/components/marketplace/GameCategoryCards";
import CustomPlaymatBanner from "@/components/marketplace/CustomPlaymatBanner";
import MarketplaceToolbar from "@/components/marketplace/MarketplaceToolbar";
import ListingCard, { type MarketListing } from "@/components/marketplace/ListingCard";
import FusedHeroSection from "@/components/marketplace/FusedHeroSection";
import FeaturesSection from "@/components/landing/FeaturesSection";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import TestimonialsSection from "@/components/landing/TestimonialsSection";
import FinalCtaSection from "@/components/landing/FinalCtaSection";
import HomePlaymatFaqSection from "@/components/marketplace/HomePlaymatFaqSection";

const GAME_LABELS: Record<string, string> = {
  mtg: "Magic: The Gathering",
  yugioh: "Yu-Gi-Oh!",
  pokemon: "Pokémon",
  onepiece: "One Piece",
};

const VALID_GAMES = ["mtg", "yugioh", "pokemon", "onepiece"];

const PAGE_SIZE = 24;

const Marketplace = () => {
  const { game: gameParam } = useParams<{ game?: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const initialGameFilter = gameParam && VALID_GAMES.includes(gameParam) ? gameParam : "all";
  const [gameFilter, setGameFilter] = useState(initialGameFilter);
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);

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

  // Compute listing counts per game
  const listingCounts = useMemo(() => {
    if (!listings) return {};
    const counts: Record<string, number> = {};
    listings.forEach((l) => {
      counts[l.game] = (counts[l.game] || 0) + 1;
    });
    return counts;
  }, [listings]);

  const filtered = useMemo(() => {
    if (!listings) return [];
    let result = listings.filter((l) => {
      const matchesSearch = l.card_name.toLowerCase().includes(search.toLowerCase());
      const matchesGame = gameFilter === "all" || l.game === gameFilter;
      return matchesSearch && matchesGame;
    });

    result.sort((a, b) => {
      switch (sortBy) {
        case "price-low": return a.price - b.price;
        case "price-high": return b.price - a.price;
        case "name": return a.card_name.localeCompare(b.card_name);
        default: return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

    return result;
  }, [listings, search, gameFilter, sortBy]);

  // Reset page when filters change
  const prevFilterKey = `${search}-${gameFilter}-${sortBy}`;
  useMemo(() => { setPage(1); }, [prevFilterKey]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginatedResults = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  // Featured = top 4 most expensive
  const featured = useMemo(() => {
    if (!listings) return [];
    return [...listings].sort((a, b) => b.price - a.price).slice(0, 4);
  }, [listings]);

  // Recent = last 8
  const recent = useMemo(() => {
    if (!listings) return [];
    return listings.slice(0, 8);
  }, [listings]);

  const handleContact = (listing: MarketListing) => {
    if (!user) {
      toast({ title: "Please sign in to message sellers", variant: "destructive" });
      return;
    }
    if (listing.user_id === user.id) {
      toast({ title: "This is your own listing", variant: "destructive" });
      return;
    }
    navigate(`/inquiry/${listing.id}`);
  };

  const showHomepage = gameFilter === "all" && !search;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SeoHead
        title={gameFilter !== "all" ? `${GAME_LABELS[gameFilter]} Cards for Sale | PlayMoreTCG` : "PlayMoreTCG Marketplace — Buy & Sell TCG Cards"}
        description={gameFilter !== "all" ? `Browse ${GAME_LABELS[gameFilter]} cards for sale on PlayMoreTCG.` : "Browse thousands of TCG cards for sale. Magic, Yu-Gi-Oh!, Pokémon & One Piece — all in one marketplace."}
        ogUrl={`https://scan-craft-deck.lovable.app${gameFilter !== "all" ? `/marketplace/${gameFilter}` : "/"}`}
      />
      <PublicNavbar />

      <main className="flex-1 px-4 py-6 sm:px-6 max-w-7xl mx-auto w-full space-y-8">
        {/* We only show the Fused Hero on the main homepage. If there is a search or a game query, we hide the main hero. */}
        {showHomepage && (
          <FusedHeroSection
            search={search}
            onSearchChange={setSearch}
            totalListings={listings?.length || 0}
          />
        )}

        {/* Category Cards */}
        <GameCategoryCards activeGame={gameFilter} listingCounts={listingCounts} />

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : showHomepage ? (
          <>
            {/* Custom Playmat Banner */}
            <div className="pb-4">
              <CustomPlaymatBanner />
            </div>

            {/* Playmat FAQ */}
            <HomePlaymatFaqSection />

            {/* Featured Listings */}
            {featured.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  <h2 className="text-lg font-black tracking-tight">Featured Listings</h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {featured.map((listing) => (
                    <ListingCard
                      key={listing.id}
                      listing={listing}
                      isOwn={listing.user_id === user?.id}
                      onContact={handleContact}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Recently Listed */}
            {recent.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <h2 className="text-lg font-black tracking-tight">Recently Listed</h2>
                  </div>
                  <Link
                    to="/"
                    onClick={() => setSearch(" ")}
                    className="text-xs font-bold text-primary hover:underline"
                  >
                    View All →
                  </Link>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {recent.map((listing) => (
                    <ListingCard
                      key={listing.id}
                      listing={listing}
                      isOwn={listing.user_id === user?.id}
                      onContact={handleContact}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* The marketing funnel sections are now moved below the <main> block */}
          </>
        ) : (
          <>
            {/* Filtered / Search results */}
            <MarketplaceToolbar
              gameFilter={gameFilter}
              sortBy={sortBy}
              onSortChange={setSortBy}
              resultCount={filtered.length}
              isLoggedIn={!!user}
            />

            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="mb-5 rounded-2xl bg-muted/30 p-7 ring-1 ring-border shadow-inner">
                  <MessageSquare className="h-10 w-10 text-muted-foreground/40" />
                </div>
                <h3 className="text-lg font-black tracking-tight mb-1.5">No listings found</h3>
                <p className="text-xs text-muted-foreground max-w-[240px]">
                  Try adjusting your search or filters.
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                  {paginatedResults.map((listing) => (
                    <ListingCard
                      key={listing.id}
                      listing={listing}
                      isOwn={listing.user_id === user?.id}
                      onContact={handleContact}
                    />
                  ))}
                </div>
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-6 pb-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => { setPage(p => p - 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" /> Previous
                    </Button>
                    <span className="text-xs text-muted-foreground px-3">
                      Page {page} of {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= totalPages}
                      onClick={() => { setPage(p => p + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    >
                      Next <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </main>

      {/* Full-Width Marketing Funnel — Only shown on homepage without active search */}
      {showHomepage && (
        <div className="w-full">
          <FeaturesSection />
          <HowItWorksSection />
          <TestimonialsSection />
          <FinalCtaSection />
        </div>
      )}

      <PublicFooter />
    </div>
  );
};

export default Marketplace;
