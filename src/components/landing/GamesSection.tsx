import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Flame, Droplets, Skull } from "lucide-react";

const games = [
  { name: "Pokémon TCG", icon: Flame, color: "text-energy-fire", desc: "Energy types, evolution lines, prize trade theory, consistency engines." },
  { name: "Magic: The Gathering", icon: Droplets, color: "text-energy-water", desc: "Mana curves, color identity, format-specific builds, Karsten mana math." },
  { name: "Yu-Gi-Oh!", icon: Skull, color: "text-energy-psychic", desc: "Ratio science, combo flowcharts, engine layering, 40-card optimization." },
];

const GamesSection = () => (
  <section id="games" className="border-t bg-card/30 py-20">
    <div className="container">
      <div className="mb-12 text-center">
        <h2 className="text-3xl font-bold tracking-tight">Three Games. One Brain.</h2>
        <p className="mt-2 text-muted-foreground">Deep integration with each game's unique mechanics and meta.</p>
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
);

export default GamesSection;
