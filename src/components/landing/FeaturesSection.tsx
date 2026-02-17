import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScanLine, DollarSign, Layers, Brain, Archive, Zap, Shield, ArrowRight } from "lucide-react";

const features = [
  { icon: Brain, title: "Market Displacement Shield", desc: "Our AI-driven feeds displace 10 manual sellers per second. Ensure you're the one holding the trigger.", tag: "Ownership" },
  { icon: Shield, title: "Manual Obsolescence", desc: "Local shops are closing. AI-neutralizing scan speeds allow 1 person to do the work of a 10-man team.", tag: "Efficiency" },
  { icon: ScanLine, title: "Instant Liquidity Event", desc: "Total store liquidation enabled in minutes. Beat the permanent market cooldown with AI listing velocity.", tag: "Liquidity" },
  { icon: Zap, title: "Neural Arbitrage Engine", desc: "Institutional-grade delta detection. Exploit buy/sell gaps before manual sellers even check the price.", tag: "Extinguish" },
  { icon: Archive, title: "AI-Dominance Vault", desc: "Financial-grade indexing protected by neural hash verification. Your assets, secured by the best.", tag: "Control" },
];

const FeaturesSection = () => (
  <section id="features" className="border-t py-24">
    <div className="container">
      <div className="mb-16 text-center">
        <p className="mb-2 text-xs font-black uppercase tracking-[0.4em] text-red-600">Total Market Displacement</p>
        <h2 className="text-3xl font-black tracking-tight md:text-6xl">Manual Entry is Dead.</h2>
        <p className="mt-3 text-muted-foreground text-xl">The market is being re-owned by AI operators. Reclaim your position or get replaced.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <Card
            key={f.title}
            className="group border-border/30 bg-card/40 backdrop-blur-sm transition-all duration-200 hover:border-primary/20 hover:bg-card/70 hover:shadow-lg hover:shadow-primary/5"
          >
            <CardContent className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/8 transition-colors group-hover:bg-primary/12">
                  <f.icon className="h-5 w-5 text-primary" />
                </div>
                <span className="rounded-full bg-muted/80 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                  {f.tag}
                </span>
              </div>
              <h3 className="mb-1.5 text-base font-semibold">{f.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-12 text-center">
        <Link to="/features">
          <Button variant="outline" className="gap-1.5 rounded-full border-border/50">
            Explore All Features <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>
    </div>
  </section>
);

export default FeaturesSection;
