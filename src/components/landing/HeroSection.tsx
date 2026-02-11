import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Sparkles, Star, Users, Zap } from "lucide-react";

const stats = [
  { icon: Users, value: "12,000+", label: "Players" },
  { icon: Star, value: "4.9/5", label: "Rating" },
  { icon: Zap, value: "2M+", label: "Cards Scanned" },
];

const HeroSection = () => (
  <section className="relative overflow-hidden">
    {/* Gradient layers */}
    <div className="absolute inset-0 bg-gradient-to-b from-primary/8 via-primary/3 to-transparent" />
    <div className="absolute -top-40 left-1/2 h-80 w-[600px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />

    <div className="container relative py-28 text-center md:py-36">
      <Badge variant="secondary" className="mb-6 gap-1.5 px-4 py-1.5 text-xs font-medium shadow-sm">
        <Sparkles className="h-3 w-3 text-primary" /> AI-Powered TCG Companion — 100% Free to Start
      </Badge>

      <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight md:text-6xl lg:text-7xl">
        Stop Losing to Bad Decks.
        <br />
        <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
          Start Winning with AI.
        </span>
      </h1>

      <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl">
        Scan your cards in seconds, and let our AI build tournament-ready decks across Pokémon, Magic, and Yu-Gi-Oh! — no guesswork, no net-decking, just wins.
      </p>

      <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link to="/auth">
          <Button size="lg" className="gap-2 rounded-full px-8 text-base shadow-lg shadow-primary/25 transition-all hover:shadow-xl hover:shadow-primary/30">
            Build Your First Deck Free <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
        <Link to="/features">
          <Button variant="ghost" size="lg" className="gap-1 text-base text-muted-foreground">
            See How It Works
          </Button>
        </Link>
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        No credit card · No downloads · Works in your browser
      </p>

      {/* Social proof stats */}
      <div className="mx-auto mt-12 flex max-w-sm items-center justify-center gap-8 border-t border-border/60 pt-8 sm:max-w-md sm:gap-12">
        {stats.map((s) => (
          <div key={s.label} className="text-center">
            <div className="flex items-center justify-center gap-1.5">
              <s.icon className="h-4 w-4 text-primary" />
              <span className="text-lg font-bold">{s.value}</span>
            </div>
            <span className="text-xs text-muted-foreground">{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default HeroSection;
