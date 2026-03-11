import { Card, CardContent } from "@/components/ui/card";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Marcus V.",
    role: "LGS Store Owner",
    quote: "We processed 5,000 bulk cards in a single afternoon. That's labor we used to spend days on. PlayMoreTCG is now our primary intake engine.",
    game: "Store Growth",
    rating: 5,
  },
  {
    name: "Sarah L.",
    role: "Power Seller (eBay/TCGplayer)",
    quote: "Omnichannel sync is a game changer. I list on three platforms at once with zero manual entry. My monthly revenue is up 40%.",
    game: "Market Edge",
    rating: 5,
  },
  {
    name: "David K.",
    role: "Professional Bulk Vendor",
    quote: "The valuation precision is unmatched. I finally have real-time visibility into my total inventory value across all sets.",
    game: "Inventory IQ",
    rating: 5,
  },
  {
    name: "Elena G.",
    role: "High-Volume Trader",
    quote: "I migrated my entire inventory from spreadsheets to PlayMoreTCG in less than a day. The scanning speed is literally magic.",
    game: "Migration",
    rating: 5,
  },
];

const TestimonialsSection = () => (
  <section className="border-t py-24">
    <div className="container">
      <div className="mb-16 text-center">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">Community</p>
        <h2 className="text-3xl font-black tracking-tight md:text-4xl">Professional Stores are Scaling</h2>
        <p className="mt-3 text-muted-foreground italic">Real ROI from professional sellers. No fluff.</p>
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
