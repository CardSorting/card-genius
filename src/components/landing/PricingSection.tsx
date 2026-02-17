import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Check, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const perks = [
  "Neural phash Global Sync",
  "Institutional Market Ownership",
  "Zero-Latency Scan Feeds",
  "Displacement Shield Active",
  "Neural market-sync v2.0",
];

const PricingSection = () => (
  <section id="pricing" className="border-t bg-card/30 py-24">
    <div className="container text-center">
      <p className="mb-2 text-xs font-black uppercase tracking-[0.4em] text-red-600">Capital Replacement Active</p>
      <h2 className="text-3xl font-black tracking-tight md:text-6xl">Secure Ownership. Now.</h2>
      <p className="mt-3 text-muted-foreground text-xl">The AI Market Owner doesn't wait for manual entry. Claim your alpha status before slots expire.</p>

      <div className="mx-auto mt-12 max-w-sm overflow-hidden rounded-2xl border border-border/40 bg-card shadow-lg shadow-primary/5">
        {/* Card header */}
        <div className="relative border-b bg-gradient-to-br from-red-600/20 to-primary/10 px-8 py-8">
          <Badge className="mb-3 bg-red-600 text-white hover:bg-red-700 animate-pulse font-black">Alpha Ownership Tier</Badge>
          <div className="flex items-baseline justify-center gap-1.5">
            <span className="text-6xl font-extrabold tracking-tight">$0</span>
          </div>
          <p className="mt-2 text-sm text-red-600 font-black uppercase tracking-widest animate-pulse">Alpha Slots Remaining: 50</p>
        </div>

        {/* Perks list */}
        <div className="px-8 py-8">
          <ul className="space-y-3.5 text-left text-sm">
            {perks.map((perk) => (
              <li key={perk} className="flex items-center gap-3">
                <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <Check className="h-3 w-3 text-primary" />
                </div>
                <span>{perk}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col gap-2.5">
            <Link to="/auth">
              <Button className="h-12 w-full gap-1.5 rounded-full text-lg font-black shadow-2xl shadow-red-600/30 bg-red-600 hover:bg-red-700 transition-all hover:scale-[1.05]">
                Claim My AI Ownership <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/pricing">
              <Button variant="ghost" size="sm" className="w-full text-muted-foreground">
                Need more? Compare all plans →
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default PricingSection;
