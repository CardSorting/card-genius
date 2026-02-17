import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScanLine, DollarSign, Layers, Brain, Archive, Zap, Shield, ArrowRight } from "lucide-react";

const features = [
  { icon: ScanLine, title: "AI Card Scanner", desc: "Identify any card in under a second — across every set ever printed for all three games.", tag: "Core" },
  { icon: DollarSign, title: "Custom Price Tracker", desc: "Set your own prices on every card and track your collection's total value in real time.", tag: "Core" },
  { icon: Layers, title: "Smart Deck Builder", desc: "AI evaluates your MTG & Yu-Gi-Oh! collection and outputs tournament-ready lists with strategy notes.", tag: "Build" },
  { icon: Brain, title: "Archetype Fusion", desc: "Discovers mechanical bridges between partial archetypes in your collection to create unique, unexpected builds.", tag: "AI" },
  { icon: Archive, title: "Collection Vault", desc: "Track every card with quantities, sets, rarity, pricing, and instant search. Your collection in the cloud.", tag: "Organize" },
  { icon: Zap, title: "Multi-Game Engine", desc: "Pokémon, Magic, and Yu-Gi-Oh! — each powered by game-specific logic and card databases.", tag: "Platform" },
  { icon: Shield, title: "Encrypted Cloud Sync", desc: "Your data is encrypted, backed up, and accessible from any device. Never lose a collection again.", tag: "Platform" },
];

const FeaturesSection = () => (
  <section id="features" className="border-t py-24">
    <div className="container">
      <div className="mb-16 text-center">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">Features</p>
        <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Built for collectors who know their cards' worth</h2>
        <p className="mt-3 text-muted-foreground">Every tool a serious collector and player needs — nothing you don't.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <Card
            key={f.title}
            className="group border-border/30 bg-card/40 backdrop-blur-sm transition-all duration-200 hover:border-primary/20 hover:bg-card/70 hover:shadow-lg hover:shadow-primary/5"
          >
            <CardContent className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/8 transition-colors group-hover:bg-primary/12">
                  <f.icon className="h-5 w-5 text-primary" />
                </div>
                <span className="rounded-full bg-muted/80 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                  {f.tag}
                </span>
              </div>
              <h3 className="mb-1.5 text-base font-semibold">{f.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-12 text-center">
        <Link to="/features">
          <Button variant="outline" className="gap-1.5 rounded-full border-border/50">
            Explore All Features <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>
    </div>
  </section>
);

export default FeaturesSection;
