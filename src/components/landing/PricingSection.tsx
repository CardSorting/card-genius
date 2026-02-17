import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Check, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const perks = [
  "Institutional Market-Sync AI",
  "Unlimited Survival Scans",
  "Arbitrage Delta Detection",
  "Meta-Shift Surge Protection",
  "Neural phash Verification",
];

const PricingSection = () => (
  <section id="pricing" className="border-t bg-card/30 py-24">
    <div className="container text-center">
      <p className="mb-2 text-xs font-black uppercase tracking-[0.3em] text-red-500">Capital Protection</p>
      <h2 className="text-3xl font-black tracking-tight md:text-5xl">Alpha Access: Secured.</h2>
      <p className="mt-3 text-muted-foreground text-lg">Join the 1% of sellers who aren't being priced out of the market.</p>

      <div className="mx-auto mt-12 max-w-sm overflow-hidden rounded-2xl border border-border/40 bg-card shadow-lg shadow-primary/5">
        {/* Card header */}
        <div className="relative border-b bg-gradient-to-br from-red-600/10 to-primary/5 px-8 py-8">
          <Badge className="mb-3 bg-red-500 text-white hover:bg-red-600 animate-pulse">Survival Tier</Badge>
          <div className="flex items-baseline justify-center gap-1.5">
            <span className="text-6xl font-extrabold tracking-tight">$0</span>
          </div>
          <p className="mt-2 text-sm text-red-500 font-bold uppercase tracking-tighter italic">Securing Your Market Position</p>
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
              <Button className="h-11 w-full gap-1.5 rounded-full text-base font-black shadow-lg shadow-red-500/20 bg-red-600 hover:bg-red-700">
                Secure My Position Now <ArrowRight className="h-3.5 w-3.5" />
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
