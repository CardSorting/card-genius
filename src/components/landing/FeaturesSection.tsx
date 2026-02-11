import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScanLine, Layers, Brain, Archive, Zap, Shield, ArrowRight } from "lucide-react";

const features = [
  { icon: ScanLine, title: "AI Card Scanner", desc: "Point your camera at any card — identified in under a second, across every set ever printed.", tag: "Core" },
  { icon: Layers, title: "Smart Deck Builder", desc: "AI evaluates your entire collection and outputs tournament-ready lists with reasoning.", tag: "Core" },
  { icon: Brain, title: "Archetype Fusion", desc: "Finds hidden bridges between partial archetypes to create unique, unexpected builds.", tag: "AI" },
  { icon: Archive, title: "Collection Manager", desc: "Track every card with quantities, sets, rarity filters, and instant search.", tag: "Organize" },
  { icon: Zap, title: "Multi-Game Engine", desc: "Pokémon, Magic, and Yu-Gi-Oh! — each with game-specific logic and meta awareness.", tag: "Platform" },
  { icon: Shield, title: "Cloud Sync", desc: "Your data is encrypted, backed up, and accessible from any device, anytime.", tag: "Platform" },
];

const FeaturesSection = () => (
  <section id="features" className="border-t py-24">
    <div className="container">
      <div className="mb-14 text-center">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">Features</p>
        <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Everything a competitive player needs</h2>
        <p className="mt-3 text-muted-foreground">Tools that think like a pro so you can play like one.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <Card
            key={f.title}
            className="group border-border/40 bg-card/50 backdrop-blur-sm transition-all hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5"
          >
            <CardHeader className="pb-2">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 transition-colors group-hover:bg-primary/15">
                  <f.icon className="h-5 w-5 text-primary" />
                </div>
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  {f.tag}
                </span>
              </div>
              <CardTitle className="text-base">{f.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-10 text-center">
        <Link to="/features">
          <Button variant="outline" className="gap-1.5 rounded-full">
            Explore All Features <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>
    </div>
  </section>
);

export default FeaturesSection;
