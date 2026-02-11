import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Sparkles, Star, Users, Zap, Play } from "lucide-react";

const stats = [
  { icon: Users, value: "12,000+", label: "Active Players" },
  { icon: Star, value: "4.9★", label: "App Store" },
  { icon: Zap, value: "2M+", label: "Cards Scanned" },
];

const logos = ["Pokémon", "Magic", "Yu-Gi-Oh!"];

const HeroSection = () => (
  <section className="relative overflow-hidden">
    {/* Ambient glow */}
    <div className="absolute inset-0 bg-gradient-to-b from-primary/8 via-primary/2 to-transparent" />
    <div className="absolute -top-48 left-1/2 h-96 w-[700px] -translate-x-1/2 rounded-full bg-primary/8 blur-[100px]" />
    <div className="absolute -bottom-24 left-1/4 h-48 w-[400px] rounded-full bg-primary/5 blur-[80px]" />

    <div className="container relative py-28 text-center md:py-40">
      {/* Trust badge */}
      <Badge variant="secondary" className="mb-8 gap-1.5 border-primary/20 px-4 py-1.5 text-xs font-medium shadow-sm">
        <Sparkles className="h-3 w-3 text-primary" /> Trusted by 12,000+ TCG players worldwide
      </Badge>

      {/* Headline */}
      <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
        Your cards deserve
        <br />
        <span className="bg-gradient-to-r from-primary via-primary/85 to-primary/60 bg-clip-text text-transparent">
          better decks.
        </span>
      </h1>

      {/* Subheadline */}
      <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg md:max-w-2xl md:text-xl">
        Scan any card. Our AI instantly builds tournament-ready decks tuned to
        your collection — across Pokémon, Magic, and Yu-Gi-Oh!
      </p>

      {/* CTAs */}
      <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link to="/auth">
          <Button
            size="lg"
            className="gap-2 rounded-full px-10 text-base shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-primary/30"
          >
            Build Your First Deck — Free <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
        <Link to="/features">
          <Button
            variant="outline"
            size="lg"
            className="gap-2 rounded-full text-base"
          >
            <Play className="h-3.5 w-3.5" /> Watch Demo
          </Button>
        </Link>
      </div>

      {/* Micro-copy */}
      <p className="mt-4 text-xs text-muted-foreground/70">
        No credit card · No downloads · Ready in 30 seconds
      </p>

      {/* Supported games strip */}
      <div className="mx-auto mt-14 max-w-xs">
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground/50">
          Works with
        </p>
        <div className="flex items-center justify-center gap-6">
          {logos.map((name) => (
            <span
              key={name}
              className="text-xs font-bold tracking-wide text-muted-foreground/40"
            >
              {name}
            </span>
          ))}
        </div>
      </div>

      {/* Social proof stats */}
      <div className="mx-auto mt-10 flex max-w-lg items-center justify-center gap-10 border-t border-border/40 pt-8">
        {stats.map((s) => (
          <div key={s.label} className="text-center">
            <div className="flex items-center justify-center gap-1.5">
              <s.icon className="h-3.5 w-3.5 text-primary/70" />
              <span className="text-lg font-bold tracking-tight">{s.value}</span>
            </div>
            <span className="text-[11px] text-muted-foreground/60">{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default HeroSection;
