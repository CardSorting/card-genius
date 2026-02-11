import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const FinalCtaSection = () => (
  <section className="relative overflow-hidden border-t py-24">
    {/* Ambient glow */}
    <div className="absolute inset-0 bg-gradient-to-t from-primary/5 via-transparent to-transparent" />
    <div className="absolute bottom-0 left-1/2 h-64 w-[500px] -translate-x-1/2 rounded-full bg-primary/8 blur-[100px]" />

    <div className="container relative text-center">
      <h2 className="mx-auto max-w-lg text-3xl font-bold tracking-tight md:text-4xl">
        Your next win starts with one scan
      </h2>
      <p className="mx-auto mt-4 max-w-md text-muted-foreground">
        Join 12,000+ players who stopped guessing and started winning. Your first deck is ready in 30 seconds.
      </p>
      <Link to="/auth" className="mt-10 inline-block">
        <Button
          size="lg"
          className="gap-2 rounded-full px-10 text-base shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-primary/30"
        >
          Build Your First Deck — Free <ArrowRight className="h-4 w-4" />
        </Button>
      </Link>
      <p className="mt-4 text-xs text-muted-foreground/60">
        No credit card required · Cancel anytime
      </p>
    </div>
  </section>
);

export default FinalCtaSection;
