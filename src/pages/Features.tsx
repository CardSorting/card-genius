import { Link } from "react-router-dom";
import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import SeoHead from "@/components/SeoHead";
import {
  ScanLine, Layers, Brain, Archive, Zap, Shield, ArrowRight,
  Camera, Search, BarChart3, Globe, Lock, Sparkles, RefreshCw,
  Users, Download,
} from "lucide-react";

const featureCategories = [
  {
    title: "Collection Management",
    features: [
      { icon: Camera, title: "Automatic Card Scanner", desc: "Use your phone camera to instantly identify cards with our advanced vision model. Supports all three games with high accuracy." },
      { icon: Search, title: "Card Database Search", desc: "Search through millions of cards across Pokémon, MTG, and Yu-Gi-Oh! databases. Add directly to your collection." },
      { icon: Archive, title: "Smart Organization", desc: "Filter by type, energy, color identity, attribute, rarity, and more. See your collection stats at a glance." },
      { icon: BarChart3, title: "Collection Analytics", desc: "Track your collection's growth, type distribution, and value over time with visual dashboards." },
    ],
  },
  {
    title: "Instant Deck Building",
    features: [
      { icon: Brain, title: "Smart Suggest", desc: "Our engine analyzes your entire collection and recommends the strongest possible deck strategies with confidence ratings." },
      { icon: Layers, title: "Archetype Templates", desc: "Choose from curated archetypes for each game — Aggro, Control, Combo, and more — and let the engine fill the slots." },
      { icon: Sparkles, title: "Freestyle Mode", desc: "Describe your dream deck in plain English and watch the system bring it to life using cards you actually own." },
      { icon: RefreshCw, title: "Archetype Fusion", desc: "The engine discovers hidden bridges between partial archetypes and fuses them into creative, competitive builds." },
    ],
  },
  {
    title: "Platform & Security",
    features: [
      { icon: Zap, title: "Multi-Game Support", desc: "Pokémon TCG, Magic: The Gathering, and Yu-Gi-Oh! with game-specific mechanics, rules, and optimizations." },
      { icon: Shield, title: "Cloud Sync", desc: "Your data is encrypted and synced across all your devices. Never lose a card or deck again." },
      { icon: Globe, title: "Works Everywhere", desc: "Fully responsive design works on desktop, tablet, and mobile. Scan cards on the go." },
      { icon: Lock, title: "Secure Authentication", desc: "Industry-standard security with email verification, encrypted passwords, and secure sessions." },
      { icon: Users, title: "Team Collaboration", desc: "Share collections and decks with your playgroup. Build together, compete harder." },
      { icon: Download, title: "Export & Share", desc: "Export decklists as formatted text for forums, tournament registration, or sharing with friends." },
    ],
  },
];

const Features = () => (
  <div className="flex min-h-screen flex-col bg-background">
    <SeoHead title="Features — PlayMoreTCG Scanner, Deck Builder & More" description="Explore PlayMoreTCG features: AI card scanner, automated deck builder, collection analytics, and multi-game support for Pokémon, MTG, and Yu-Gi-Oh!" ogUrl="https://playmoretcg.com/features" />
    <PublicNavbar />

    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
      <div className="container relative py-20 text-center md:py-28">
        <Badge variant="secondary" className="mb-4 px-3 py-1 text-xs">
          <Sparkles className="mr-1 inline h-3 w-3" /> Feature Overview
        </Badge>
        <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
          Powerful Tools for <span className="text-primary">Every Player</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
          From casual collectors to tournament grinders — PlayMoreTCG has everything you need to manage, build, and win.
        </p>
      </div>
    </section>

    {featureCategories.map((cat, idx) => (
      <section key={cat.title} className={`border-t py-20 ${idx % 2 === 0 ? "bg-card/30" : ""}`}>
        <div className="container">
          <h2 className="mb-8 text-2xl font-bold tracking-tight">{cat.title}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {cat.features.map((f) => (
              <Card key={f.title} className="border-border/50 bg-card/60 backdrop-blur-sm transition-shadow hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <f.icon className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle className="text-lg">{f.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    ))}

    {/* CTA */}
    <section className="border-t py-16">
      <div className="container text-center">
        <h2 className="text-2xl font-bold tracking-tight">Ready to Get Started?</h2>
        <p className="mt-2 text-muted-foreground">Create your free account and start building today.</p>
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

export default Features;
