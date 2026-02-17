import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Check, ArrowRight, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import BillingToggle from "@/components/ui/billing-toggle";

const perks = [
  "Neural scanning v2.0 active",
  "Institutional Market Ownership",
  "Zero-Latency Scan Feeds",
  "Displacement Shield Active",
  "Real-time Meta Displacement",
];

const PricingSection = () => {
  const [isYearly, setIsYearly] = useState(false);

  return (
    <section id="pricing" className="relative border-t border-border/40 bg-card/20 py-24 md:py-32 overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-0 right-0 h-[500px] w-[500px] bg-red-600/5 blur-[120px] -z-10" />

      <div className="container relative z-10 text-center">
        <p className="mb-4 text-xs font-black uppercase tracking-[0.4em] text-red-600">Secure Your Tactical Advantage</p>
        <h2 className="text-4xl font-black tracking-tight md:text-7xl uppercase italic">
          Dominate <br className="md:hidden" /> <span className="text-red-600">The Shift</span>
        </h2>
        <p className="mt-6 mx-auto max-w-2xl text-muted-foreground text-lg md:text-xl font-medium">
          The AI Market Owner doesn't wait for manual entry. Claim your alpha status before slots expire.
        </p>

        <div className="mt-12 flex justify-center">
          <BillingToggle isYearly={isYearly} onChange={setIsYearly} />
        </div>

        <div className="mx-auto mt-16 max-w-xl overflow-hidden rounded-[2rem] border border-red-600/30 bg-card/80 backdrop-blur-2xl shadow-2xl shadow-red-600/10 transition-all hover:border-red-600/50 hover:shadow-red-600/20 group">
          {/* Card header */}
          <div className="relative border-b border-border/40 bg-gradient-to-br from-red-600/10 to-primary/5 px-10 py-12">
            <Badge className="mb-6 bg-red-600 text-white hover:bg-red-700 animate-pulse font-black px-4 py-1">
              PROMPT: ALPHA OWNERSHIP TIER
            </Badge>
            <div className="flex items-baseline justify-center gap-2">
              <span className="text-7xl font-black tracking-tighter text-foreground">${isYearly ? "12" : "15"}</span>
              <span className="text-sm font-bold uppercase text-muted-foreground tracking-widest">
                / {isYearly ? "Month" : "Month"}
              </span>
            </div>
            <p className="mt-4 text-sm text-red-600 font-black uppercase tracking-widest animate-pulse">
              Alpha Slots Remaining: 12
            </p>
          </div>

          {/* Perks list */}
          <div className="px-10 py-12">
            <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-600/10 mx-auto">
              <Zap className="h-7 w-7 text-red-600" />
            </div>

            <ul className="grid gap-4 text-left md:grid-cols-1 max-w-sm mx-auto">
              {perks.map((perk) => (
                <li key={perk} className="flex items-center gap-4 group/item">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-600/10 text-red-600 ring-1 ring-red-600/20 transition-transform group-hover/item:scale-110">
                    <Check className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-sm font-medium text-muted-foreground group-hover/item:text-foreground transition-colors">{perk}</span>
                </li>
              ))}
            </ul>

            <div className="mt-12 flex flex-col gap-4">
              <Link to="/auth">
                <Button className="h-16 w-full gap-3 rounded-2xl text-lg font-black uppercase tracking-[0.1em] shadow-[0_20px_40px_-12px_rgba(220,38,38,0.4)] bg-red-600 hover:bg-red-700 transition-all hover:scale-[1.02] active:scale-[0.98]">
                  Claim My AI Ownership <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link to="/pricing">
                <Button variant="ghost" className="h-12 w-full text-muted-foreground hover:text-foreground font-bold hover:bg-white/5">
                  View Institutional Tiers →
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
