import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Check, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const perks = [
  "Unlimited AI deck builds",
  "100 cards in your vault",
  "All three games supported",
  "AI card scanner included",
  "Cloud sync across devices",
];

const PricingSection = () => (
  <section id="pricing" className="border-t bg-card/30 py-24">
    <div className="container text-center">
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">Pricing</p>
      <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Free to win.</h2>
      <p className="mt-3 text-muted-foreground">Everything you need to build winning decks — no paywall.</p>

      <div className="mx-auto mt-12 max-w-sm overflow-hidden rounded-2xl border border-border/40 bg-card shadow-lg shadow-primary/5">
        {/* Card header */}
        <div className="relative border-b bg-gradient-to-br from-primary/8 to-primary/3 px-8 py-8">
          <Badge className="mb-3 bg-primary/15 text-primary hover:bg-primary/15">Most Popular</Badge>
          <div className="flex items-baseline justify-center gap-1.5">
            <span className="text-6xl font-extrabold tracking-tight">$0</span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">Free forever · No credit card required</p>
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
              <Button className="h-11 w-full gap-1.5 rounded-full text-base shadow-md shadow-primary/20">
                Get Started Free <ArrowRight className="h-3.5 w-3.5" />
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
