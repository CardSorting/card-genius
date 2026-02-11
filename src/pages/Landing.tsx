import { Link } from "react-router-dom";
import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ScanLine, Layers, Brain, Archive, Zap, Shield, Sparkles,
  Flame, Droplets, Skull, Check, ArrowRight, Quote,
  Camera, Cpu, Save,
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
  { name: "Pokémon TCG", icon: Flame, color: "text-energy-fire", desc: "Energy types, evolution lines, prize trade theory, consistency engines." },
  { name: "Magic: The Gathering", icon: Droplets, color: "text-energy-water", desc: "Mana curves, color identity, format-specific builds, Karsten mana math." },
  { name: "Yu-Gi-Oh!", icon: Skull, color: "text-energy-psychic", desc: "Ratio science, combo flowcharts, engine layering, 40-card optimization." },
];

const howItWorks = [
  { step: "1", icon: Camera, title: "Scan or Search", desc: "Use your camera to scan cards or search our database of every card ever printed." },
  { step: "2", icon: Cpu, title: "AI Builds Your Deck", desc: "Our AI analyzes synergies, ratios, and meta trends to construct the perfect deck." },
  { step: "3", icon: Save, title: "Save & Play", desc: "Save your deck, export the list, and take it to your next tournament or game night." },
];

const testimonials = [
  { name: "Jake M.", role: "Competitive Pokémon Player", quote: "The Smart Suggest feature found a rogue Gardevoir build I never would have thought of. Went 6-2 at regionals with it." },
  { name: "Priya S.", role: "MTG Commander Enthusiast", quote: "Finally an app that understands color identity and mana math. My Prossh deck has never been more consistent." },
  { name: "Carlos R.", role: "Yu-Gi-Oh! Local Champion", quote: "The ratio science is legit. It nailed my starter density and even suggested a satellite engine I didn't know I had cards for." },
  { name: "Emily T.", role: "Casual Collector", quote: "I just wanted to catalog my collection. Now I'm building decks I actually win with. This app converted me into a player." },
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
            <Link to="/features">
              <Button variant="outline" size="lg">Learn More</Button>
            </Link>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">No credit card required · Free forever plan</p>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-t bg-card/30 py-20">
        <div className="container">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold tracking-tight">How It Works</h2>
            <p className="mt-2 text-muted-foreground">Three steps to smarter deck building.</p>
          </div>
          <div className="mx-auto grid max-w-3xl gap-8 md:grid-cols-3">
            {howItWorks.map((step) => (
              <div key={step.step} className="text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                  <step.icon className="h-6 w-6 text-primary" />
                </div>
                <div className="mb-1 text-xs font-bold uppercase tracking-widest text-primary">Step {step.step}</div>
                <h3 className="font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t py-20">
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
          <div className="mt-8 text-center">
            <Link to="/features">
              <Button variant="outline" className="gap-1">
                View All Features <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Supported Games */}
      <section id="games" className="border-t bg-card/30 py-20">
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

      {/* Testimonials */}
      <section className="border-t py-20">
        <div className="container">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold tracking-tight">Loved by Players</h2>
            <p className="mt-2 text-muted-foreground">See what the community is saying.</p>
          </div>
          <div className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-2">
            {testimonials.map((t) => (
              <Card key={t.name} className="border-border/50">
                <CardContent className="pt-6">
                  <Quote className="mb-2 h-5 w-5 text-primary/40" />
                  <p className="text-sm italic text-muted-foreground leading-relaxed">"{t.quote}"</p>
                  <div className="mt-4 border-t pt-3">
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Teaser */}
      <section id="pricing" className="border-t bg-card/30 py-20">
        <div className="container text-center">
          <h2 className="text-3xl font-bold tracking-tight">Simple, Fair Pricing</h2>
          <p className="mt-2 text-muted-foreground">Start free. Upgrade when you're ready.</p>
          <div className="mx-auto mt-8 flex max-w-md flex-col items-center gap-4 rounded-lg border bg-card p-8">
            <div>
              <span className="text-5xl font-extrabold">$0</span>
              <span className="text-sm text-muted-foreground"> to start</span>
            </div>
            <ul className="space-y-2 text-left text-sm">
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> 100 cards free forever</li>
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> AI deck builder included</li>
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> All three games supported</li>
            </ul>
            <div className="flex gap-2">
              <Link to="/auth">
                <Button className="gap-1">Get Started <ArrowRight className="h-3 w-3" /></Button>
              </Link>
              <Link to="/pricing">
                <Button variant="outline">View Plans</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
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
