import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Camera, DollarSign, Layers, ArrowRight } from "lucide-react";

const steps = [
  {
    step: "01",
    icon: Camera,
    title: "Digital Asset Intake",
    desc: "Rapid scanning identifies card, set, and edition instantly across Pokémon, Magic, and Yu-Gi-Oh!. Turn physical bulk into digital assets in seconds.",
  },
  {
    step: "02",
    icon: DollarSign,
    title: "Market-Sync Valuation",
    desc: "Automated price tracking ensures your inventory is always valued at peak market rates. Secure your margins with institutional-grade data.",
  },
  {
    step: "03",
    icon: Layers,
    title: "Omnichannel Deployment",
    desc: "Push your inventory to Shopify, eBay, and TCGplayer instantly. Professional reach for high-volume sellers with zero manual friction.",
  },
];

const HowItWorksSection = () => (
  <section className="border-t bg-card/30 py-24">
    <div className="container">
      <div className="mb-16 text-center">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          How It Works
        </p>
        <h2 className="text-3xl font-black tracking-tight md:text-4xl text-foreground">
          Your Digital Revenue Engine
        </h2>
        <p className="mt-3 text-muted-foreground">
          Zero manual entry. Infinite market reach. Scalable business growth.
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
