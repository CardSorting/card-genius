import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Check, ArrowRight } from "lucide-react";

const PricingSection = () => (
  <section id="pricing" className="border-t bg-card/30 py-20">
    <div className="container text-center">
      <h2 className="text-3xl font-bold tracking-tight">Start Free. Upgrade When You're Winning.</h2>
      <p className="mt-2 text-muted-foreground">No paywalls on the core experience.</p>
      <div className="mx-auto mt-8 flex max-w-md flex-col items-center gap-4 rounded-xl border bg-card p-8 shadow-sm">
        <div>
          <span className="text-5xl font-extrabold">$0</span>
          <span className="text-sm text-muted-foreground"> / forever</span>
        </div>
        <ul className="space-y-2 text-left text-sm">
          <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> 100 cards free forever</li>
          <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> AI deck builder included</li>
          <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> All three games supported</li>
        </ul>
        <div className="flex gap-2">
          <Link to="/auth">
            <Button className="gap-1 rounded-full shadow-sm">Start Building <ArrowRight className="h-3 w-3" /></Button>
          </Link>
          <Link to="/pricing">
            <Button variant="outline">Compare Plans</Button>
          </Link>
        </div>
      </div>
    </div>
  </section>
);

export default PricingSection;
