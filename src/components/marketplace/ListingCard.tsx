import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageSquare, Store, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Capacitor } from "@capacitor/core";

const GAME_LABELS: Record<string, string> = {
  mtg: "MTG",
  yugioh: "YGO",
  pokemon: "PKM",
  onepiece: "OP",
};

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

interface ListingCardProps {
  listing: MarketListing;
  isOwn: boolean;
  onContact: (listing: MarketListing) => void;
}

const ListingCard = ({ listing, isOwn, onContact }: ListingCardProps) => {
  const [isSaved, setIsSaved] = useState(false);

  const toggleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsSaved(!isSaved);
    if (Capacitor.isNativePlatform()) {
      await Haptics.impact({ style: ImpactStyle.Medium });
    }
  };

  return (
    <Card className="group overflow-hidden rounded-[2rem] border-white/5 bg-card/40 backdrop-blur-sm transition-all duration-300 active:scale-[0.97] hover:shadow-2xl hover:shadow-primary/10">
      <Link to={`/marketplace/card/${listing.id}`}>
        <div className="relative bg-muted/20 aspect-[2.5/3.5] overflow-hidden">
          <img
            src={listing.card_image_url || "/placeholder.svg"}
            alt={listing.card_name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            loading="lazy"
          />
          
          {/* Quick Save Button */}
          <button 
            onClick={toggleSave}
            className={cn(
              "absolute top-3 right-3 h-8 w-8 rounded-full flex items-center justify-center transition-all duration-300 z-10 backdrop-blur-md border border-white/10",
              isSaved ? "bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.5)]" : "bg-black/20 text-white/70 hover:bg-black/40"
            )}
          >
            <Heart className={cn("h-4 w-4 transition-transform duration-300", isSaved && "fill-current scale-125")} />
          </button>

          <Badge className="absolute top-3 left-3 text-[8px] font-black uppercase bg-black/40 text-white backdrop-blur-md border-0 shadow-sm px-2 h-5 rounded-full">
            {GAME_LABELS[listing.game] || listing.game}
          </Badge>
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
        </div>
      </Link>
      
      <CardContent className="p-3.5 space-y-2">
        <div className="space-y-0.5">
          <Link to={`/marketplace/card/${listing.id}`}>
            <h4 className="text-[13px] font-black truncate leading-tight tracking-tight">
              {listing.card_name}
            </h4>
          </Link>
          {listing.card_set && (
            <p className="text-[10px] font-bold text-muted-foreground/60 truncate uppercase tracking-wider">{listing.card_set}</p>
          )}
        </div>

        <div className="flex items-center justify-between pt-1">
          <div className="flex flex-col">
            <span className="text-lg font-black text-emerald-500 leading-none">
              ${listing.price.toFixed(2)}
            </span>
            <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40 mt-1">
              {listing.condition.replace("_", " ")}
            </span>
          </div>
          
          {listing.shops && (
            <Link
              to={`/shop/${listing.shops.slug}`}
              className="h-7 w-7 rounded-full bg-muted/50 flex items-center justify-center border border-white/5 active:scale-90 transition-transform shadow-inner"
              title={listing.shops.name}
            >
              <Store className="h-3 w-3 text-muted-foreground" />
            </Link>
          )}
        </div>

        <Button
          className={cn(
            "w-full h-9 text-[10px] font-black uppercase tracking-widest mt-1 rounded-xl transition-all shadow-md active:scale-95",
            isOwn ? "bg-muted text-muted-foreground border-white/5" : "bg-primary hover:bg-primary/90 text-primary-foreground shadow-primary/20"
          )}
          size="sm"
          onClick={(e) => {
            e.preventDefault();
            onContact(listing);
          }}
          disabled={isOwn}
        >
          {isOwn ? "Owned" : (
            <>
              <MessageSquare className="mr-2 h-3.5 w-3.5" /> Message
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
};

export { type MarketListing };
export default ListingCard;
