import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const FinalCtaSection = () => (
  <section className="border-t py-20">
    <div className="container text-center">
      <h2 className="text-3xl font-bold tracking-tight">Your Next Win Starts Here</h2>
      <p className="mx-auto mt-2 max-w-lg text-muted-foreground">
        Join thousands of players who stopped guessing and started winning. Scan your first card in under 30 seconds.
      </p>
      <Link to="/auth" className="mt-8 inline-block">
        <Button size="lg" className="gap-2 rounded-full px-10 text-base shadow-lg shadow-primary/25">
          Build Your First Deck Free <ArrowRight className="h-4 w-4" />
        </Button>
      </Link>
    </div>
  </section>
);

export default FinalCtaSection;
