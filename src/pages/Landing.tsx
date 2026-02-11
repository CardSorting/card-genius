import { Link } from "react-router-dom";
import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ScanLine, Layers, Brain, Archive, Zap, Shield, Sparkles,
  Flame, Droplets, Skull, Check, ArrowRight,
} from "lucide-react";

const features = [
  { icon: ScanLine, title: "AI Card Scanner", desc: "Point your camera at any card and instantly identify it with AI-powered recognition." },
  { icon: Layers, title: "Smart Deck Builder", desc: "Our AI analyzes your collection and builds optimized, tournament-ready decks." },
  { icon: Brain, title: "Archetype Intelligence", desc: "Discovers hidden synergies and fuses partial archetypes into creative builds." },
  { icon: Archive, title: "Collection Manager", desc: "Track every card you own with quantities, sets, and real-time filtering." },
  { icon: Zap, title: "Multi-Game Support", desc: "Pokémon TCG, Magic: The Gathering, and Yu-Gi-Oh! — all in one app." },
  { icon: Shield, title: "Cloud Sync", desc: "Your collection and decks are saved securely and accessible from any device." },
];

const games = [
  { name: "Pokémon TCG", icon: Flame, color: "text-energy-fire", desc: "Energy types, evolution lines, prize trade theory." },
  { name: "Magic: The Gathering", icon: Droplets, color: "text-energy-water", desc: "Mana curves, color identity, format-specific builds." },
  { name: "Yu-Gi-Oh!", icon: Skull, color: "text-energy-psychic", desc: "Ratio science, combo flowcharts, engine layering." },
];

const pricingPlans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    desc: "Get started with the basics.",
    features: ["Up to 100 cards", "Manual card entry", "1 saved deck", "Basic search"],
    cta: "Get Started",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$9",
    period: "/month",
    desc: "For serious collectors and players.",
    features: ["Unlimited cards", "AI card scanner", "Unlimited decks", "Smart deck builder", "Cloud sync", "Priority support"],
    cta: "Start Free Trial",
    highlighted: true,
  },
  {
    name: "Team",
    price: "$29",
    period: "/month",
    desc: "For playgroups and stores.",
    features: ["Everything in Pro", "Up to 10 members", "Shared collections", "Deck sharing", "Analytics dashboard", "API access"],
    cta: "Contact Us",
    highlighted: false,
  },
];

const Landing = () => {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <PublicNavbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="container relative py-24 text-center md:py-32">
          <Badge variant="secondary" className="mb-4 px-3 py-1 text-xs">
            <Sparkles className="mr-1 inline h-3 w-3" /> AI-Powered TCG Companion
          </Badge>
          <h1 className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight md:text-6xl">
            Your Cards. <span className="text-primary">Your Decks.</span> Your Vault.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
            Scan, collect, and build championship-level decks across Pokémon, Magic, and Yu-Gi-Oh! with AI that thinks like a pro player.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <Link to="/auth">
              <Button size="lg" className="gap-2 px-8">
                Get Started Free <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <a href="#features">
              <Button variant="outline" size="lg">Learn More</Button>
            </a>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">No credit card required · Free forever plan</p>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t bg-card/30 py-20">
        <div className="container">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold tracking-tight">Everything You Need</h2>
            <p className="mt-2 text-muted-foreground">Powerful tools built for every type of TCG player.</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <Card key={f.title} className="border-border/50 bg-card/60 backdrop-blur-sm transition-shadow hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <f.icon className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle className="text-lg">{f.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{f.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Supported Games */}
      <section id="games" className="border-t py-20">
        <div className="container">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold tracking-tight">Three Games. One App.</h2>
            <p className="mt-2 text-muted-foreground">Deep integration with each game's unique mechanics.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {games.map((g) => (
              <Card key={g.name} className="text-center transition-shadow hover:shadow-md">
                <CardHeader>
                  <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                    <g.icon className={`h-7 w-7 ${g.color}`} />
                  </div>
                  <CardTitle className="text-xl">{g.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{g.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-t bg-card/30 py-20">
        <div className="container">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold tracking-tight">Simple, Fair Pricing</h2>
            <p className="mt-2 text-muted-foreground">Start free and upgrade when you're ready.</p>
          </div>
          <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-3">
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
                  <ul className="flex-1 space-y-2">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm">
                        <Check className="h-4 w-4 flex-shrink-0 text-primary" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link to="/auth" className="mt-6">
                    <Button
                      className="w-full"
                      variant={plan.highlighted ? "default" : "outline"}
                    >
                      {plan.cta}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t py-20">
        <div className="container text-center">
          <h2 className="text-3xl font-bold tracking-tight">Ready to Build Your Vault?</h2>
          <p className="mt-2 text-muted-foreground">Join thousands of players managing their collections with CardVault.</p>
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
};

export default Landing;
