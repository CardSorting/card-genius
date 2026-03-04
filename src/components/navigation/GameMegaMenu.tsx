import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { type MarketListing } from "@/components/marketplace/ListingCard";
import { Link } from "react-router-dom";
import { Loader2, ArrowRight, TrendingUp, Sparkles, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";

interface GameMegaMenuProps {
    game: string;
    label: string;
    color: string;
    bgColor: string;
}

const GameMegaMenu = ({ game, label, color, bgColor }: GameMegaMenuProps) => {
    const { data: listings, isLoading } = useQuery({
        queryKey: ["mega-menu-listings", game],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("shop_listings")
                .select("*, shops(slug, name)")
                .eq("game", game)
                .eq("status", "active")
                .order("created_at", { ascending: false })
                .limit(3);
            if (error) throw error;
            return data as MarketListing[];
        },
        staleTime: 60000, // 1 minute
    });

    return (
        <div className="flex w-[600px] flex-col overflow-hidden rounded-3xl border border-white/10 bg-background/95 p-0 shadow-2xl backdrop-blur-3xl lg:w-[700px]">
            <div className="grid grid-cols-12">
                {/* Featured Listings Section */}
                <div className="col-span-8 p-6">
                    <div className="mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <TrendingUp className={cn("h-4 w-4", color)} />
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/80">
                                Latest {label} Listings
                            </h4>
                        </div>
                        <Link
                            to={`/marketplace/${game}`}
                            className="group flex items-center gap-1 text-[10px] font-bold text-primary hover:underline hover:underline-offset-4"
                        >
                            View All <ArrowRight className="h-2.5 w-2.5 transition-transform group-hover:translate-x-0.5" />
                        </Link>
                    </div>

                    {isLoading ? (
                        <div className="flex h-[200px] items-center justify-center">
                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground/30" />
                        </div>
                    ) : listings && listings.length > 0 ? (
                        <div className="grid grid-cols-3 gap-4">
                            {listings.map((listing) => (
                                <Link
                                    key={listing.id}
                                    to={`/marketplace/card/${listing.id}`}
                                    className="group block space-y-2 transition-transform active:scale-95"
                                >
                                    <div className="relative aspect-[2.5/3.5] overflow-hidden rounded-xl bg-muted/20 ring-1 ring-white/5 shadow-sm group-hover:ring-primary/20 transition-all">
                                        <img
                                            src={listing.card_image_url || "/placeholder.svg"}
                                            alt={listing.card_name}
                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                    <div className="space-y-0.5 px-1">
                                        <p className="line-clamp-1 text-[10px] font-bold text-foreground group-hover:text-primary transition-colors">
                                            {listing.card_name}
                                        </p>
                                        <p className={cn("text-xs font-black", color)}>
                                            ${listing.price.toFixed(2)}
                                        </p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="flex h-[200px] flex-col items-center justify-center rounded-2xl bg-muted/5 border border-dashed border-white/5">
                            <ShoppingBag className="h-8 w-8 text-muted-foreground/20 mb-2" />
                            <p className="text-[10px] font-medium text-muted-foreground/50 italic">No active listings currently</p>
                        </div>
                    )}
                </div>

                {/* Sidebar / Quick Links */}
                <div className="col-span-4 border-l border-white/5 bg-white/[0.02] p-6">
                    <div className="space-y-6">
                        <div>
                            <h5 className="mb-3 text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Explore</h5>
                            <div className="space-y-2">
                                <Link
                                    to={`/marketplace/${game}`}
                                    className="flex items-center gap-2 rounded-lg py-1.5 text-xs font-bold text-muted-foreground transition-all hover:text-foreground hover:translate-x-1"
                                >
                                    <Sparkles className="h-3 w-3 text-primary/60" /> New Arrivals
                                </Link>
                                <Link
                                    to={`/marketplace/${game}`}
                                    className="flex items-center gap-2 rounded-lg py-1.5 text-xs font-bold text-muted-foreground transition-all hover:text-foreground hover:translate-x-1"
                                >
                                    <TrendingUp className="h-3 w-3 text-primary/60" /> Best Sellers
                                </Link>
                                <Link
                                    to={`/marketplace/${game}`}
                                    className="flex items-center gap-2 rounded-lg py-1.5 text-xs font-bold text-muted-foreground transition-all hover:text-foreground hover:translate-x-1"
                                >
                                    <ShoppingBag className="h-3 w-3 text-primary/60" /> Recently Sold
                                </Link>
                            </div>
                        </div>

                        <div className={cn("rounded-2xl p-4 ring-1 ring-inset transition-all", bgColor, "ring-white/5 border border-white/5 shadow-inner")}>
                            <p className="mb-1 text-[10px] font-black uppercase tracking-widest text-foreground/80 opacity-60">Ready to sell?</p>
                            <p className="mb-3 text-[10px] font-medium text-muted-foreground leading-relaxed">Turn your {label} collection into cash instantly.</p>
                            <Link to="/auth">
                                <button className={cn("w-full rounded-lg py-2 text-[10px] font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-lg", color.replace('text', 'bg').replace('-500', '-600'), "text-white")}>
                                    Create Listing
                                </button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer Branding */}
            <div className="flex items-center justify-between border-t border-white/5 bg-white/[0.01] px-6 py-3">
                <span className="text-[9px] font-bold text-muted-foreground/40 italic">Meta-Sync Ready — Updates Every 60s</span>
                <div className="flex gap-4">
                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors cursor-pointer">Buyer Protection</span>
                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors cursor-pointer">Verified Sellers</span>
                </div>
            </div>
        </div>
    );
};

export default GameMegaMenu;
