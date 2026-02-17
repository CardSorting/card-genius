import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";

const FinalCtaSection = () => (
  <section className="relative overflow-hidden border-t py-28 md:py-32">
    {/* Ambient glow */}
    <div className="absolute inset-0 bg-gradient-to-t from-primary/6 via-transparent to-transparent" />
    <div className="absolute bottom-0 left-1/2 h-72 w-[600px] -translate-x-1/2 rounded-full bg-primary/8 blur-[120px]" />

    <div className="container relative text-center">
      <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
        <Sparkles className="h-6 w-6 text-primary" />
      </div>

      <h2 className="mx-auto max-w-4xl text-4xl font-black tracking-tight md:text-7xl">
        AI is Re-Owning the Market. <br />
        <span className="bg-gradient-to-r from-red-600 to-primary bg-clip-text text-transparent italic underline decoration-red-500/30">Don't be Replaced.</span>
      </h2>
      <p className="mx-auto mt-4 max-w-2xl text-muted-foreground text-xl">
        Manual entry is no longer a business model—it's a path to extinction. Secure your <span className="text-foreground font-black uppercase">AI Market Ownership</span> position today.
      </p>

      <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <Link to="/auth">
          <Button
            size="lg"
            className="h-12 gap-2 rounded-full px-10 text-base font-semibold shadow-lg shadow-primary/25 transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-primary/35"
          >
            Build Your First Deck — Free <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      <p className="mt-4 text-xs text-muted-foreground/50">
        No credit card · No downloads · Works in your browser
      </p>
    </div>
  </section>
);

export default FinalCtaSection;
