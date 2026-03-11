import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Camera, DollarSign, Layers, ArrowRight } from "lucide-react";

const steps = [
  {
    step: "01",
    icon: Camera,
    title: "Scan Any Card",
    desc: "Point your phone camera or type a name. Our system identifies the card, set, and edition instantly across Pokémon, Magic, and Yu-Gi-Oh!.",
  },
  {
    step: "02",
    icon: DollarSign,
    title: "Set Your Price",
    desc: "Add your own custom price to each card. Track your collection's total value at a glance — your prices, your way.",
  },
  {
    step: "03",
    icon: Layers,
    title: "Build & Compete",
    desc: "For MTG & Yu-Gi-Oh! players — our platform builds tournament-ready decks from your actual collection, optimized for synergies and the current meta.",
  },
];

const HowItWorksSection = () => (
  <section className="border-t bg-card/30 py-24">
    <div className="container">
      <div className="mb-16 text-center">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          How It Works
        </p>
        <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
          Scan, price, and play in three steps
        </h2>
        <p className="mt-3 text-muted-foreground">
          No setup. No learning curve. Just smarter collecting.
        </p>
      </div>

      <div className="mx-auto max-w-4xl">
        <div className="relative">
          {/* Vertical connector line (desktop) */}
          <div className="absolute left-8 top-0 hidden h-full w-px bg-gradient-to-b from-primary/20 via-primary/10 to-transparent md:block" />

          <div className="space-y-10 md:space-y-12">
            {steps.map((s) => (
              <div key={s.step} className="flex gap-6 md:gap-8">
                {/* Icon column */}
                <div className="relative shrink-0">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border/50 bg-card shadow-sm">
                    <s.icon className="h-7 w-7 text-primary" />
                  </div>
                  <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground shadow">
                    {s.step}
                  </span>
                </div>

                {/* Text column */}
                <div className="pt-2">
                  <h3 className="mb-1 text-lg font-semibold">{s.title}</h3>
                  <p className="max-w-md text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Inline CTA */}
        <div className="mt-12 text-center">
          <Link to="/auth">
            <Button className="gap-1.5 rounded-full shadow-sm">
              Try It Now — Free <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  </section>
);

export default HowItWorksSection;
