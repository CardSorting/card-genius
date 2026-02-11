import { Camera, Cpu, Save, ArrowRight } from "lucide-react";

const steps = [
  { step: "1", icon: Camera, title: "Scan or Search", desc: "Point your camera at any card — or search our database of every card ever printed." },
  { step: "2", icon: Cpu, title: "AI Builds Your Deck", desc: "Our engine analyzes synergies, ratios, and meta trends to construct a winning list." },
  { step: "3", icon: Save, title: "Save & Dominate", desc: "Export your deck, tweak it to your style, and take it to your next event." },
];

const HowItWorksSection = () => (
  <section className="border-t bg-card/30 py-20">
    <div className="container">
      <div className="mb-12 text-center">
        <h2 className="text-3xl font-bold tracking-tight">From Cards to Wins in 60 Seconds</h2>
        <p className="mt-2 text-muted-foreground">Three steps. Zero friction.</p>
      </div>
      <div className="mx-auto grid max-w-3xl gap-8 md:grid-cols-3">
        {steps.map((s, i) => (
          <div key={s.step} className="relative text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
              <s.icon className="h-6 w-6 text-primary" />
            </div>
            <div className="mb-1 text-xs font-bold uppercase tracking-widest text-primary">Step {s.step}</div>
            <h3 className="font-semibold">{s.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{s.desc}</p>
            {i < steps.length - 1 && (
              <ArrowRight className="absolute -right-4 top-7 hidden h-5 w-5 text-border md:block" />
            )}
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default HowItWorksSection;
