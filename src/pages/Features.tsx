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
    title: "Collection Intelligence",
    features: [
      { icon: Camera, title: "Precision TCG Scanner", desc: "Use your camera to instantly identify cards with our advanced multi-game vision model. Supports Pokémon, MTG, and YGO with extreme accuracy." },
      { icon: Search, title: "Global Search Matrix", desc: "Search through complete card databases. Access prices, text, and ruling counts directly for your favorite games. Add instantly to your vault." },
      { icon: Archive, title: "Strategic Organization", desc: "Filter by ATK, DEF, Level, Energy, Attribute, and Archetype. See your core engines and splashable staples at a glance." },
      { icon: BarChart3, title: "Marketplace Analytics", desc: "Track the total value of your collection over time with live data from major TCG marketplaces. See what's trending in the meta." },
    ],
  },
  {
    title: "Battlefront Deck Architecture",
    features: [
      { icon: Brain, title: "Synergy Suggest", desc: "Our engine analyzes your card pool and recommends the strongest possible archetype builds with competitive heuristic ratings." },
      { icon: Layers, title: "Archetype Templates", desc: "Choose from dozens of competitive TCG archetypes — Control, One-Card-Combo, or Rogue — and let the engine fill the slots." },
      { icon: Sparkles, title: "Freestyle Cues", desc: "Describe your dream deck in plain English (e.g. 'Pure Fire Kings with a Snake-Eye engine') and watch the system build it for you." },
      { icon: RefreshCw, title: "Strategy Fusion", desc: "The engine discovers hidden bridges between engine pieces and staples, fusing partial archetypes into unique, competitive builds." },
    ],
  },
  {
    title: "Professional Vault Standards",
    features: [
      { icon: Zap, title: "Multi-TCG Native Engine", desc: "Built for top-tier competitive play. Game-specific mechanics like Prize Cards, Mana, and Chain Links are baked in." },
      { icon: Shield, title: "Secure Cloud Sync", desc: "Your player data is encrypted and synced across all your devices. Your secret tech is safe and always available." },
      { icon: Globe, title: "Responsive Interface", desc: "Fully responsive design for desktop and mobile. Scan at your local game store or tune builds on the train." },
      { icon: Lock, title: "Vault Security", desc: "Industry-standard security with end-to-end encryption. Your collection data remains private and protected." },
      { icon: Users, title: "Player Networks", desc: "Share decks with your team or playgroup. Build collaborative strategies and refine them for the next tournament." },
      { icon: Download, title: "Tournament Export", desc: "Export decklists in official tournament PDF formats, marketplace CSVs, or simple text for Discord and forums." },
    ],
  },
];

const Features = () => (
  <div className="flex min-h-screen flex-col bg-background">
    <SeoHead title="Features — PlayMoreTCG Professional TCG Scanner & Deck Builder" description="Explore PlayMoreTCG features: Precision AI card scanner, strategic deck builder, collection analytics, and tournament compliance for Pokémon, MTG, and YGO." ogUrl="https://playmoretcg.com/features" />
    <PublicNavbar />

    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
      <div className="container relative py-20 text-center md:py-28">
        <Badge variant="secondary" className="mb-4 px-3 py-1 text-xs">
          <Sparkles className="mr-1 inline h-3 w-3" /> System Overview
        </Badge>
        <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl uppercase italic leading-tight">
          The Competitive <span className="text-primary italic">Player Suite</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground font-medium opacity-80 italic">
          From casual locals to championship grinders — PlayMoreTCG provides the ultimate advantage for your TCG journey.
        </p>
      </div>
    </section>

    {featureCategories.map((cat, idx) => (
      <section key={cat.title} className={`border-t py-20 ${idx % 2 === 0 ? "bg-card/30" : ""}`}>
        <div className="container">
          <h2 className="mb-12 text-3xl font-bold tracking-tight uppercase italic text-center">{cat.title}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {cat.features.map((f) => (
              <Card key={f.title} className="border-border/50 bg-card/60 backdrop-blur-sm transition-all hover:shadow-xl hover:border-primary/30 group shadow-lg">
                <CardHeader className="pb-3">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <f.icon className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle className="text-base font-bold uppercase tracking-tight">{f.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed italic opacity-80 group-hover:opacity-100 transition-opacity">{f.desc}</p>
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
        <h2 className="text-2xl font-bold tracking-tight uppercase italic">Initialize Your Vault</h2>
        <p className="mt-2 text-muted-foreground text-sm font-medium italic opacity-70">Begin your competitive evolution.</p>
        <Link to="/auth" className="mt-8 inline-block">
          <Button size="lg" className="gap-2 px-10 h-14 rounded-full font-black text-sm uppercase tracking-widest shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all scale-105 active:scale-95 bg-primary">
            Get Technical <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </section>

    <PublicFooter />
  </div>
);

export default Features;
