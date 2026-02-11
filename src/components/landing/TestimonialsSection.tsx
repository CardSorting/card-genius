import { Card, CardContent } from "@/components/ui/card";
import { Quote, Star } from "lucide-react";

const testimonials = [
  { name: "Jake M.", role: "Competitive Pokémon Player", quote: "The Smart Suggest feature found a rogue Gardevoir build I never would have thought of. Went 6-2 at regionals with it.", rating: 5 },
  { name: "Priya S.", role: "MTG Commander Enthusiast", quote: "Finally an app that understands color identity and mana math. My Prossh deck has never been more consistent.", rating: 5 },
  { name: "Carlos R.", role: "Yu-Gi-Oh! Local Champion", quote: "The ratio science is legit. It nailed my starter density and even suggested a satellite engine I didn't know I had cards for.", rating: 5 },
  { name: "Emily T.", role: "Casual Collector", quote: "I just wanted to catalog my collection. Now I'm building decks I actually win with. This app converted me into a player.", rating: 5 },
];

const TestimonialsSection = () => (
  <section className="border-t py-24">
    <div className="container">
      <div className="mb-14 text-center">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">Testimonials</p>
        <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Players are winning more</h2>
        <p className="mt-3 text-muted-foreground">Don't take our word for it — hear from the community.</p>
      </div>

      <div className="mx-auto grid max-w-5xl gap-5 sm:grid-cols-2">
        {testimonials.map((t) => (
          <Card key={t.name} className="border-border/40 transition-all hover:shadow-lg hover:shadow-primary/5">
            <CardContent className="p-6">
              <div className="mb-3 flex gap-0.5">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-primary text-primary" />
                ))}
              </div>
              <p className="text-sm leading-relaxed text-foreground/80">"{t.quote}"</p>
              <div className="mt-5 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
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
