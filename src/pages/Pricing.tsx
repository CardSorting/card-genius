import { Link } from "react-router-dom";
import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, ArrowRight } from "lucide-react";

const pricingPlans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    desc: "Perfect for getting started.",
    features: [
      "Up to 100 cards in collection",
      "Manual card entry",
      "1 saved deck",
      "Basic search & filtering",
      "Single game support",
    ],
    cta: "Get Started",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$9",
    period: "/month",
    desc: "For serious collectors and competitive players.",
    features: [
      "Unlimited cards",
      "AI card scanner",
      "Unlimited saved decks",
      "Smart Suggest & Freestyle AI",
      "All three games",
      "Cloud sync across devices",
      "Priority email support",
      "Collection export",
    ],
    cta: "Start Free Trial",
    highlighted: true,
  },
  {
    name: "Team",
    price: "$29",
    period: "/month",
    desc: "For playgroups, stores, and organizations.",
    features: [
      "Everything in Pro",
      "Up to 10 team members",
      "Shared collections",
      "Deck sharing & collaboration",
      "Analytics dashboard",
      "API access",
      "Dedicated support",
      "Custom branding",
    ],
    cta: "Contact Sales",
    highlighted: false,
  },
];

const faqs = [
  { q: "Can I switch plans?", a: "Yes, upgrade or downgrade anytime. Changes take effect immediately." },
  { q: "Is there a free trial for Pro?", a: "Yes! Start with a 14-day free trial. No credit card required." },
  { q: "What happens to my data if I downgrade?", a: "Your data is preserved. You'll retain read access but some features will be limited." },
  { q: "Do you offer annual billing?", a: "Yes — save 20% with annual billing on Pro and Team plans." },
];

const Pricing = () => (
  <div className="flex min-h-screen flex-col bg-background">
    <PublicNavbar />

    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
      <div className="container relative py-20 text-center md:py-28">
        <Badge variant="secondary" className="mb-4 px-3 py-1 text-xs">Pricing</Badge>
        <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
          Simple, <span className="text-primary">Fair Pricing</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
          Start free. Upgrade when you're ready. No hidden fees, no surprises.
        </p>
      </div>
    </section>

    {/* Plans */}
    <section className="border-t py-20">
      <div className="container">
        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
          {pricingPlans.map((plan) => (
            <Card
              key={plan.name}
              className={`relative flex flex-col transition-shadow hover:shadow-md ${
                plan.highlighted ? "border-primary shadow-lg ring-1 ring-primary/20" : ""
              }`}
            >
              {plan.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="px-3">Most Popular</Badge>
                </div>
              )}
              <CardHeader className="text-center">
                <CardTitle className="text-lg">{plan.name}</CardTitle>
                <div className="mt-2">
                  <span className="text-4xl font-extrabold">{plan.price}</span>
                  <span className="text-sm text-muted-foreground">{plan.period}</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{plan.desc}</p>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col">
                <ul className="flex-1 space-y-2.5">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link to="/auth" className="mt-6">
                  <Button className="w-full" variant={plan.highlighted ? "default" : "outline"}>
                    {plan.cta}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Annual discount callout */}
        <div className="mx-auto mt-8 max-w-md rounded-lg border bg-muted/30 p-4 text-center">
          <p className="text-sm font-medium">💡 Save 20% with annual billing</p>
          <p className="text-xs text-muted-foreground">Switch to yearly and get 2 months free on Pro and Team.</p>
        </div>
      </div>
    </section>

    {/* Pricing FAQ */}
    <section className="border-t bg-card/30 py-20">
      <div className="container mx-auto max-w-2xl">
        <h2 className="mb-8 text-center text-2xl font-bold tracking-tight">Pricing FAQ</h2>
        <div className="space-y-4">
          {faqs.map((f) => (
            <div key={f.q} className="rounded-lg border bg-card p-4">
              <h3 className="text-sm font-semibold">{f.q}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* CTA */}
    <section className="border-t py-16">
      <div className="container text-center">
        <h2 className="text-2xl font-bold tracking-tight">Ready to Level Up?</h2>
        <p className="mt-2 text-muted-foreground">Join thousands of players building smarter with CardVault.</p>
        <Link to="/auth" className="mt-6 inline-block">
          <Button size="lg" className="gap-2 px-8">
            Get Started Free <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </section>

    <PublicFooter />
  </div>
);

export default Pricing;
