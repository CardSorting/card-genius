import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Flame, Droplets, Skull, ArrowRight } from "lucide-react";

const games = [
  {
    name: "Pokémon TCG",
    icon: Flame,
    color: "text-energy-fire",
    bg: "bg-energy-fire/10",
    bullets: ["Energy typing & weakness math", "Evolution line optimization", "Prize trade theory", "Consistency engine analysis"],
  },
  {
    name: "Magic: The Gathering",
    icon: Droplets,
    color: "text-energy-water",
    bg: "bg-energy-water/10",
    bullets: ["Karsten-accurate mana bases", "Color identity enforcement", "Format-specific card pools", "Curve & tempo modeling"],
  },
  {
    name: "Yu-Gi-Oh!",
    icon: Skull,
    color: "text-energy-psychic",
    bg: "bg-energy-psychic/10",
    bullets: ["Ratio science & starter density", "Combo flowchart mapping", "Engine layering & garnets", "40-card optimization"],
  },
];

const GamesSection = () => (
  <section id="games" className="border-t bg-card/30 py-24">
    <div className="container">
      <div className="mb-14 text-center">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">Supported Games</p>
        <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Three games. One brain.</h2>
        <p className="mt-3 text-muted-foreground">
          Not a generic tool — purpose-built AI for each game's unique mechanics.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {games.map((g) => (
          <Card key={g.name} className="overflow-hidden transition-all hover:shadow-lg hover:shadow-primary/5">
            <CardContent className="p-6">
              <div className="mb-4 flex items-center gap-3">
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${g.bg}`}>
                  <g.icon className={`h-6 w-6 ${g.color}`} />
                </div>
                <h3 className="text-lg font-bold">{g.name}</h3>
              </div>
              <ul className="space-y-2">
                {g.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${g.bg}`} />
                    {b}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-10 text-center">
        <Link to="/auth">
          <Button className="gap-1.5 rounded-full shadow-sm">
            Try It With Your Cards <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>
    </div>
  </section>
);

export default GamesSection;
