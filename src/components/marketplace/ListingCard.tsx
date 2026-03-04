import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageSquare, Store } from "lucide-react";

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
  return (
    <Card className="group overflow-hidden hover:shadow-xl transition-all duration-200 hover:-translate-y-0.5 border-border/60">
      <Link to={`/marketplace/card/${listing.id}`}>
        <div className="relative bg-muted/30">
          <img
            src={listing.card_image_url || "/placeholder.svg"}
            alt={listing.card_name}
            className="w-full aspect-[2.5/3.5] object-cover group-hover:scale-[1.03] transition-transform duration-300"
            loading="lazy"
          />
          <Badge className="absolute top-2 left-2 text-[7px] font-black uppercase bg-background/90 text-foreground backdrop-blur-sm border-0 shadow-sm">
            {GAME_LABELS[listing.game] || listing.game}
          </Badge>
          {listing.rarity && (
            <Badge variant="outline" className="absolute top-2 right-2 text-[7px] bg-background/90 backdrop-blur-sm border-0 shadow-sm">
              {listing.rarity}
            </Badge>
          )}
        </div>
      </Link>
      <CardContent className="p-3 space-y-1.5">
        <Link to={`/marketplace/card/${listing.id}`}>
          <h4 className="text-xs font-bold truncate hover:text-primary transition-colors leading-tight">
            {listing.card_name}
          </h4>
        </Link>
        {listing.card_set && (
          <p className="text-[9px] text-muted-foreground truncate">{listing.card_set}</p>
        )}
        <div className="flex items-end justify-between pt-1">
          <div>
            <span className="text-base sm:text-lg font-black text-primary leading-none">
              ${listing.price.toFixed(2)}
            </span>
            <p className="text-[8px] text-muted-foreground capitalize mt-0.5">
              {listing.condition.replace("_", " ")}
            </p>
          </div>
        </div>
        {listing.shops && (
          <Link
            to={`/shop/${listing.shops.slug}`}
            className="text-[9px] font-bold text-muted-foreground hover:text-primary transition-colors flex items-center gap-1 pt-0.5"
          >
            <Store className="h-2.5 w-2.5" /> {listing.shops.name}
          </Link>
        )}
        <Button
          className="w-full h-8 text-[10px] font-bold mt-1"
          size="sm"
          variant={isOwn ? "secondary" : "default"}
          onClick={(e) => {
            e.preventDefault();
            onContact(listing);
          }}
          disabled={isOwn}
        >
          {isOwn ? "Your listing" : (
            <>
              <MessageSquare className="mr-1 h-3 w-3" /> I'm Interested
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
};

export { type MarketListing };
export default ListingCard;
