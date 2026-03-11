import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface MarketplaceHeroProps {
  search: string;
  onSearchChange: (value: string) => void;
  totalListings: number;
}

const MarketplaceHero = ({ search, onSearchChange, totalListings }: MarketplaceHeroProps) => {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/15 via-primary/5 to-accent/10 border border-border/50 px-6 py-10 sm:px-10 sm:py-14">
      {/* Ambient glow */}
      <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-primary/5 blur-2xl" />

      <div className="relative z-10 max-w-2xl">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-2">
          PlayMoreTCG Marketplace
        </p>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-foreground leading-[1.1] mb-3">
          Build Your Shop. Beat the Market.
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground max-w-lg mb-6 leading-relaxed">
          Professional inventory control that turns scanning hours into selling dollars. <span className="text-foreground font-bold">Zero manual entry, 100% market dominance.</span>
        </p>

        {/* Search bar */}
        <div className="flex gap-2 max-w-lg">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search for cards, sets, or sellers…"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9 h-11 bg-background/80 backdrop-blur-sm border-border/60"
            />
          </div>
          <Button className="h-11 px-6 font-bold shrink-0">Search</Button>
        </div>
      </div>
    </section>
  );
};

export default MarketplaceHero;
