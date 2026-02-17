import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Sparkles, Play, Shield, Clock, CreditCard, ScanLine, Zap } from "lucide-react";

const trustPoints = [
  { icon: Shield, text: "Institutional Replacement" },
  { icon: Zap, text: "AI Market Ownership" },
  { icon: Clock, text: "Zero-Latency Listing" },
];

const HeroSection = () => (
  <section className="relative overflow-hidden">
    {/* Layered ambient glow */}
    <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-primary/3 to-transparent" />
    <div className="absolute -top-48 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-primary/6 blur-[120px]" />
    <div className="absolute bottom-0 right-1/4 h-48 w-[300px] rounded-full bg-primary/4 blur-[80px]" />

    <div className="container relative py-24 text-center md:py-36 lg:py-44">
      {/* Pill badge */}
      <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-red-500/10 px-4 py-2 shadow-sm animate-pulse">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
        </span>
        <span className="text-xs font-black text-red-500 uppercase tracking-widest">
          Critical Market Surge Active — Don't Get Listed Out
        </span>
      </div>

      {/* Headline — emotional, benefit-first */}
      <h1 className="mx-auto max-w-5xl text-4xl font-black tracking-tight sm:text-7xl md:text-8xl lg:text-[6rem] lg:leading-[0.9]">
        Your Shop is Going Extinct.
        <br />
        <span className="bg-gradient-to-r from-red-600 via-primary to-primary/80 bg-clip-text text-transparent italic underline decoration-red-500/30">
          AI is the New Market Owner.
        </span>
      </h1>

      {/* Value prop — specific, concrete */}
      <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg md:max-w-2xl md:text-xl font-medium">
        Manual sellers are not just slow—they are being <span className="text-red-600 font-black uppercase">Replaced</span>. The <span className="font-bold text-foreground underline decoration-primary/30">PlayMoreTCG AI Ecosystem</span> has already displaced 1,000+ shops. Secure survival or accept displacement.
      </p>

      {/* Primary + Secondary CTA */}
      <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
        <Link to="/auth">
          <Button
            size="lg"
            className="h-14 gap-2 rounded-full px-10 text-lg font-black shadow-2xl shadow-red-600/30 transition-all hover:scale-[1.08] hover:shadow-red-600/50 sm:px-12 bg-red-600 hover:bg-red-700 animate-bounce-subtle"
          >
            Claim Your AI Ownership — Prevent your store from going extinct
            <ArrowRight className="h-5 w-5" />
          </Button>
        </Link>
        <Link to="/features">
          <Button
            variant="outline"
            size="lg"
            className="h-12 gap-2 rounded-full border-border/60 px-6 text-base"
          >
            <Play className="h-3.5 w-3.5" /> See How It Works
          </Button>
        </Link>
      </div>

      {/* Trust row */}
      <div className="mx-auto mt-8 flex items-center justify-center gap-6">
        {trustPoints.map((tp) => (
          <div key={tp.text} className="flex items-center gap-1.5">
            <tp.icon className="h-3.5 w-3.5 text-primary/60" />
            <span className="text-xs text-muted-foreground">{tp.text}</span>
          </div>
        ))}
      </div>

      {/* Social proof bar */}
      <div className="mx-auto mt-16 max-w-xl rounded-xl border border-border/30 bg-card/40 px-6 py-4 backdrop-blur-sm">
        <div className="flex items-center justify-center gap-8 sm:gap-12">
          <div className="text-center">
            <p className="text-xl font-bold tracking-tight">12K+</p>
            <p className="text-[11px] text-muted-foreground">Collectors</p>
          </div>
          <div className="h-8 w-px bg-border/40" />
          <div className="text-center">
            <p className="text-xl font-bold tracking-tight">2M+</p>
            <p className="text-[11px] text-muted-foreground">Cards Scanned</p>
          </div>
          <div className="h-8 w-px bg-border/40" />
          <div className="text-center">
            <p className="text-xl font-bold tracking-tight">4.9★</p>
            <p className="text-[11px] text-muted-foreground">Rating</p>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default HeroSection;
