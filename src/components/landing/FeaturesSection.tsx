import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScanLine, DollarSign, Layers, Brain, Archive, Zap, Shield, ArrowRight } from "lucide-react";

const features = [
  { icon: Brain, title: "Market Panic Protection", desc: "AI detects meta-shifts in real-time. Catch price spikes before your inventory devaluates.", tag: "Survival" },
  { icon: Shield, title: "Competitor AI Domination", desc: "Manual sellers lose 40% ROI. Our ecosystem ensures you are the one undercutting with precision.", tag: "Elite" },
  { icon: ScanLine, title: "Liquidation Velocity", desc: "Turn raw cardboard into active marketplace listings in 5 seconds per card. Beat the feed.", tag: "Liquidity" },
  { icon: Zap, title: "Arbitrage Delta Sync", desc: "Identifies buy/sell gaps across major platforms automatically. Dominate the arbitrage surge.", tag: "Dominate" },
  { icon: Archive, title: "Institutional Vault", desc: "Total collection security with financial-grade indexing and live market-sync valuation.", tag: "Secure" },
];

const FeaturesSection = () => (
  <section id="features" className="border-t py-24">
    <div className="container">
      <div className="mb-16 text-center">
        <p className="mb-2 text-xs font-black uppercase tracking-[0.3em] text-red-500">Extinction-Level Tooling</p>
        <h2 className="text-3xl font-black tracking-tight md:text-5xl">Adapt or be Liquidated</h2>
        <p className="mt-3 text-muted-foreground text-lg">Stop paying the competition for their research. Dominate or get priced out.</p>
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
