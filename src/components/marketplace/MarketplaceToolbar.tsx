import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Store, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

const GAME_LABELS: Record<string, string> = {
  mtg: "Magic: The Gathering",
  yugioh: "Yu-Gi-Oh!",
  pokemon: "Pokémon",
  onepiece: "One Piece",
};

const VALID_GAMES = ["mtg", "yugioh", "pokemon", "onepiece"];

interface MarketplaceToolbarProps {
  gameFilter: string;
  sortBy: string;
  onSortChange: (value: string) => void;
  resultCount: number;
  isLoggedIn: boolean;
}

const MarketplaceToolbar = ({
  gameFilter,
  sortBy,
  onSortChange,
  resultCount,
  isLoggedIn,
}: MarketplaceToolbarProps) => {
  return (
    <div className="flex items-center justify-between gap-4 flex-wrap">
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-black tracking-tight">
          {gameFilter !== "all" ? GAME_LABELS[gameFilter] : "All Listings"}
        </h2>
        <span className="text-[10px] font-bold text-muted-foreground bg-muted/60 rounded-full px-2.5 py-0.5">
          {resultCount.toLocaleString()} results
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Select value={sortBy} onValueChange={onSortChange}>
          <SelectTrigger className="w-40 h-9 text-xs">
            <SlidersHorizontal className="h-3 w-3 mr-1.5 text-muted-foreground" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest First</SelectItem>
            <SelectItem value="price-low">Price: Low → High</SelectItem>
            <SelectItem value="price-high">Price: High → Low</SelectItem>
            <SelectItem value="name">Name A–Z</SelectItem>
          </SelectContent>
        </Select>
        {isLoggedIn && (
          <Link to="/dashboard/shop">
            <Button variant="outline" size="sm" className="h-9 text-[11px] font-bold gap-1.5">
              <Store className="h-3.5 w-3.5" /> My Shop
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
};

export default MarketplaceToolbar;
