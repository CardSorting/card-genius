import { Card, CardContent } from "@/components/ui/card";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Jake M.",
    role: "Competitive Pokémon Player",
    quote: "Smart Suggest found a rogue Gardevoir build I never would have thought of. Went 6-2 at regionals with it.",
    game: "Pokémon",
    rating: 5,
  },
  {
    name: "Priya S.",
    role: "MTG Commander Enthusiast",
    quote: "Finally an app that understands color identity and mana math. My Prossh deck has never been more consistent.",
    game: "Magic",
    rating: 5,
  },
  {
    name: "Carlos R.",
    role: "Yu-Gi-Oh! Local Champion",
    quote: "The ratio science is legit. It nailed my starter density and even suggested a satellite engine I didn't know I had cards for.",
    game: "Yu-Gi-Oh!",
    rating: 5,
  },
  {
    name: "Emily T.",
    role: "Casual Collector → Competitor",
    quote: "I just wanted to catalog my collection. Now I'm building decks I actually win with. This app turned me into a player.",
    game: "All Games",
    rating: 5,
  },
];

const TestimonialsSection = () => (
  <section className="border-t py-24">
    <div className="container">
      <div className="mb-16 text-center">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">Community</p>
        <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Players are winning more</h2>
        <p className="mt-3 text-muted-foreground">Real results from real players. No fluff.</p>
      </div>

      <div className="mx-auto grid max-w-5xl gap-5 sm:grid-cols-2">
        {testimonials.map((t) => (
          <Card key={t.name} className="border-border/30 transition-all duration-200 hover:border-primary/15 hover:shadow-lg hover:shadow-primary/5">
            <CardContent className="p-6">
              {/* Stars + game tag */}
              <div className="mb-3 flex items-center justify-between">
                <div className="flex gap-0.5">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-primary/80 text-primary/80" />
                  ))}
                </div>
                <span className="rounded-full bg-muted/80 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                  {t.game}
                </span>
              </div>

              {/* Quote */}
              <p className="text-sm leading-relaxed text-foreground/80">"{t.quote}"</p>

              {/* Author */}
              <div className="mt-5 flex items-center gap-3 border-t border-border/30 pt-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-semibold leading-tight">{t.name}</p>
                  <p className="text-[11px] text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  </section>
);

export default TestimonialsSection;
