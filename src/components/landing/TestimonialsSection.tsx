import { Card, CardContent } from "@/components/ui/card";
import { Quote } from "lucide-react";

const testimonials = [
  { name: "Jake M.", role: "Competitive Pokémon Player", quote: "The Smart Suggest feature found a rogue Gardevoir build I never would have thought of. Went 6-2 at regionals with it." },
  { name: "Priya S.", role: "MTG Commander Enthusiast", quote: "Finally an app that understands color identity and mana math. My Prossh deck has never been more consistent." },
  { name: "Carlos R.", role: "Yu-Gi-Oh! Local Champion", quote: "The ratio science is legit. It nailed my starter density and even suggested a satellite engine I didn't know I had cards for." },
  { name: "Emily T.", role: "Casual Collector", quote: "I just wanted to catalog my collection. Now I'm building decks I actually win with. This app converted me into a player." },
];

const TestimonialsSection = () => (
  <section className="border-t py-20">
    <div className="container">
      <div className="mb-12 text-center">
        <h2 className="text-3xl font-bold tracking-tight">Loved by Players</h2>
        <p className="mt-2 text-muted-foreground">See what the community is saying.</p>
      </div>
      <div className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-2">
        {testimonials.map((t) => (
          <Card key={t.name} className="border-border/50">
            <CardContent className="pt-6">
              <Quote className="mb-2 h-5 w-5 text-primary/40" />
              <p className="text-sm italic leading-relaxed text-muted-foreground">"{t.quote}"</p>
              <div className="mt-4 border-t pt-3">
                <p className="text-sm font-semibold">{t.name}</p>
                <p className="text-xs text-muted-foreground">{t.role}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  </section>
);

export default TestimonialsSection;
