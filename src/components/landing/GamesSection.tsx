import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Flame, Droplets, Skull, ArrowRight, Check } from "lucide-react";

const games = [
  {
    name: "Pokémon TCG",
    icon: Flame,
    color: "text-energy-fire",
    bg: "bg-energy-fire/10",
    borderHover: "hover:border-energy-fire/30",
    bullets: ["Energy typing & weakness math", "Evolution line optimization", "Prize trade theory", "Consistency engine tuning"],
  },
  {
    name: "Magic: The Gathering",
    icon: Droplets,
    color: "text-energy-water",
    bg: "bg-energy-water/10",
    borderHover: "hover:border-energy-water/30",
    bullets: ["Karsten-accurate mana bases", "Color identity & format rules", "CMC curve architecture", "Tempo & threat modeling"],
  },
  {
    name: "Yu-Gi-Oh!",
    icon: Skull,
    color: "text-energy-psychic",
    bg: "bg-energy-psychic/10",
    borderHover: "hover:border-energy-psychic/30",
    bullets: ["Ratio science & starter density", "Combo flowchart mapping", "Engine layering & garnets", "40-card optimization"],
  },
];

const GamesSection = () => (
  <section id="games" className="border-t bg-card/30 py-24">
    <div className="container">
      <div className="mb-16 text-center">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">Supported Games</p>
        <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Three games. Zero compromises.</h2>
        <p className="mt-3 max-w-lg mx-auto text-muted-foreground">
          Not a generic tool — purpose-built AI that understands each game's mechanics, ban lists, and meta.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {games.map((g) => (
          <Card key={g.name} className={`border-border/30 transition-all duration-200 ${g.borderHover} hover:shadow-lg`}>
            <CardContent className="p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${g.bg}`}>
                  <g.icon className={`h-6 w-6 ${g.color}`} />
                </div>
                <div>
                  <h3 className="text-base font-bold">{g.name}</h3>
                  <p className="text-[11px] text-muted-foreground">Full game engine</p>
                </div>
              </div>
              <ul className="space-y-2.5">
                {g.bullets.map((b) => (
                  <li key={b} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                    <Check className={`h-3.5 w-3.5 shrink-0 ${g.color}`} />
                    {b}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-12 text-center">
        <Link to="/auth">
          <Button className="gap-1.5 rounded-full shadow-sm shadow-primary/15">
            Try It With Your Cards <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>
    </div>
  </section>
);

export default GamesSection;
