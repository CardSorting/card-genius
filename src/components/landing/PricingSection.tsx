import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Check, ArrowRight, Sparkles } from "lucide-react";

const perks = [
  "Unlimited AI deck builds",
  "100 cards in your vault",
  "All three games supported",
  "Card scanner included",
  "Cloud sync across devices",
];

const PricingSection = () => (
  <section id="pricing" className="border-t bg-card/30 py-24">
    <div className="container text-center">
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">Pricing</p>
      <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Start free. No strings attached.</h2>
      <p className="mt-3 text-muted-foreground">Everything you need to compete — on the house.</p>

      <div className="mx-auto mt-10 max-w-sm overflow-hidden rounded-2xl border bg-card shadow-md">
        {/* Header */}
        <div className="border-b bg-primary/5 px-8 py-6">
          <div className="flex items-baseline justify-center gap-1">
            <span className="text-5xl font-extrabold">$0</span>
            <span className="text-base text-muted-foreground">/ forever</span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Free plan • No credit card</p>
        </div>

        {/* Perks */}
        <div className="px-8 py-6">
          <ul className="space-y-3 text-left text-sm">
            {perks.map((perk) => (
              <li key={perk} className="flex items-center gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-primary" />
                <span>{perk}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-col gap-2">
            <Link to="/auth">
              <Button className="w-full gap-1.5 rounded-full shadow-sm">
                Get Started Free <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
            <Link to="/pricing">
              <Button variant="ghost" size="sm" className="w-full text-muted-foreground">
                Compare all plans
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default PricingSection;
