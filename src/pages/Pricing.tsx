import { useState } from "react";
import { Link } from "react-router-dom";
import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, ArrowRight, Zap, Target, ShieldCheck } from "lucide-react";
import BillingToggle from "@/components/ui/billing-toggle";
import { cn } from "@/lib/utils";

const pricingPlans = [
  {
    name: "Manual Survivor",
    monthlyPrice: 0,
    yearlyPrice: 0,
    icon: <Target className="h-6 w-6 text-muted-foreground" />,
    desc: "Bare minimum for those resisting the shift.",
    features: [
      "100 Card Neural Cache",
      "Manual Data Entry (Slow)",
      "Single Meta Tracking",
      "Community Price Sync",
      "Standard Latency",
    ],
    cta: "Start Resisting",
    highlighted: false,
  },
  {
    name: "AI Market Owner",
    monthlyPrice: 15,
    yearlyPrice: 12,
    icon: <Zap className="h-6 w-6 text-red-600" />,
    desc: "Dominate the market with zero-latency automation.",
    features: [
      "Unlimited Neural Scanning",
      "Predictive Meta Analysis",
      "Real-time Price Displacement",
      "Institutional Feed Access",
      "Priority Neural Compute",
      "Certified Alpha Badge",
    ],
    cta: "Claim Dominance",
    highlighted: true,
  },
  {
    name: "Institutional Core",
    monthlyPrice: 39,
    yearlyPrice: 29,
    icon: <ShieldCheck className="h-6 w-6 text-primary" />,
    desc: "For syndicates and large-scale operations.",
    features: [
      "Full API Core Access",
      "Multi-Node Team Sync",
      "White-Label Distribution",
      "Custom Neural Models",
      "Strategic Consultation",
      "24/7 Command Support",
    ],
    cta: "Initialize Core",
    highlighted: false,
  },
];

const faqs = [
  { q: "Is this safe from market shifts?", a: "Our AI Shield is designed specifically to anticipate and neutralize market volatility before it affects your assets." },
  { q: "Can I upgrade my neural tier?", a: "Yes. Tier upgrades are instant. The neural network expands to accommodate your growing fleet." },
  { q: "What happens to my data in a blackout?", a: "Everything is synced to the Global Neural Cache. Your institutional data is immutable." },
];

const Pricing = () => {
  const [isYearly, setIsYearly] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicNavbar />

      <section className="relative overflow-hidden pt-20 pb-12 md:pt-32 md:pb-24">
        {/* Background effects */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-0 left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-red-600/5 blur-[120px]" />
          <div className="absolute bottom-0 right-0 h-[300px] w-[300px] bg-primary/5 blur-[100px]" />
        </div>

        <div className="container relative z-10 text-center">
          <Badge className="mb-6 bg-red-600 text-white hover:bg-red-700 font-black animate-pulse px-4 py-1">
            NETWORK STATUS: CRITICAL SHIFT DETECTED
          </Badge>
          <h1 className="text-5xl font-black tracking-tighter md:text-8xl lg:text-9xl uppercase leading-[0.85] italic underline decoration-red-600/30 underline-offset-8 decoration-8">
            Ownership <br /> <span className="text-red-600">is not</span> <br /> Optional
          </h1>
          <p className="mx-auto mt-8 max-w-2xl text-xl text-muted-foreground font-medium md:text-2xl leading-relaxed">
            The manual era is ending. Choose your tier of survival before the window closes.
          </p>

          <div className="mt-12 flex justify-center">
            <BillingToggle isYearly={isYearly} onChange={setIsYearly} />
          </div>
        </div>
      </section>

      {/* Plans Grid */}
      <section className="relative z-10 px-4 pb-24 md:px-0">
        <div className="container">
          <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-3 md:gap-8">
            {pricingPlans.map((plan) => (
              <Card
                key={plan.name}
                className={cn(
                  "group relative flex flex-col border-border/40 bg-card/50 backdrop-blur-xl transition-all duration-500 hover:border-red-600/50 hover:shadow-[0_0_50px_-12px_rgba(220,38,38,0.25)]",
                  plan.highlighted && "border-red-600/50 bg-red-600/[0.02] shadow-[0_0_40px_-12px_rgba(220,38,38,0.2)] md:scale-105 z-20"
                )}
              >
                {plan.highlighted && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4">
                    <Badge className="bg-red-600 text-black font-black uppercase text-[10px] tracking-widest ring-4 ring-background">
                      Recommended Alpha
                    </Badge>
                  </div>
                )}

                <CardHeader className="p-8 pb-0">
                  <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-muted/30 ring-1 ring-white/5 transition-transform group-hover:scale-110 group-hover:bg-red-600/10 group-hover:ring-red-600/20">
                    {plan.icon}
                  </div>
                  <CardTitle className="text-2xl font-black uppercase tracking-tight">{plan.name}</CardTitle>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{plan.desc}</p>

                  <div className="mt-6 flex items-baseline gap-1">
                    <span className="text-5xl font-black tracking-tight text-foreground">
                      ${isYearly ? plan.yearlyPrice : plan.monthlyPrice}
                    </span>
                    <span className="text-sm font-bold uppercase text-muted-foreground tracking-widest px-2">
                      / {isYearly ? "Month (Billed Yearly)" : "Month"}
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="flex flex-1 flex-col p-8 pt-8">
                  <div className="h-px w-full bg-gradient-to-r from-transparent via-border/60 to-transparent mb-8" />
                  <ul className="flex-1 space-y-4">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-3 text-sm font-medium">
                        <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-600/10 text-red-600 ring-1 ring-red-600/20">
                          <Check className="h-3 w-3" />
                        </div>
                        <span className="text-muted-foreground group-hover:text-foreground transition-colors">{f}</span>
                      </li>
                    ))}
                  </ul>

                  <Link to="/auth" className="mt-10">
                    <Button
                      className={cn(
                        "group/btn w-full gap-2 rounded-xl h-14 text-sm font-black uppercase tracking-[0.2em] transition-all active:scale-95",
                        plan.highlighted
                          ? "bg-red-600 text-white hover:bg-red-700 hover:shadow-[0_0_20px_rgba(220,38,38,0.4)]"
                          : "bg-white/5 text-foreground hover:bg-white/10 ring-1 ring-white/10"
                      )}
                    >
                      {plan.cta} <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="border-t border-border/40 py-24 bg-card/20 overflow-hidden relative">
        <div className="container max-w-4xl relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-sm font-black uppercase tracking-[0.4em] text-red-600 mb-4">Tactical Intelligence</h2>
            <h3 className="text-3xl font-black tracking-tight md:text-5xl uppercase italic">Frequently Analyzed Intel</h3>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {faqs.map((f) => (
              <div key={f.q} className="rounded-2xl border border-border/40 bg-background/50 p-8 backdrop-blur-md transition-all hover:border-red-600/30">
                <h4 className="text-sm font-black uppercase tracking-widest text-foreground flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-red-600 animate-pulse" />
                  {f.q}
                </h4>
                <p className="mt-4 text-sm text-muted-foreground leading-relaxed font-medium">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

export default Pricing;
