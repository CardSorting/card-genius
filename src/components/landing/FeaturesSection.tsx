import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScanLine, Layers, Brain, Archive, Zap, Shield, ArrowRight } from "lucide-react";

const features = [
  { icon: ScanLine, title: "AI Card Scanner", desc: "Point your camera at any card and instantly identify it with AI-powered recognition." },
  { icon: Layers, title: "Smart Deck Builder", desc: "Our AI analyzes your collection and builds optimized, tournament-ready decks." },
  { icon: Brain, title: "Archetype Intelligence", desc: "Discovers hidden synergies and fuses partial archetypes into creative builds." },
  { icon: Archive, title: "Collection Manager", desc: "Track every card you own with quantities, sets, and real-time filtering." },
  { icon: Zap, title: "Multi-Game Support", desc: "Pokémon TCG, Magic: The Gathering, and Yu-Gi-Oh! — all in one app." },
  { icon: Shield, title: "Cloud Sync", desc: "Your collection and decks are saved securely and accessible from any device." },
];

const FeaturesSection = () => (
  <section id="features" className="border-t py-20">
    <div className="container">
      <div className="mb-12 text-center">
        <h2 className="text-3xl font-bold tracking-tight">Everything You Need to Compete</h2>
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
);

export default FeaturesSection;
