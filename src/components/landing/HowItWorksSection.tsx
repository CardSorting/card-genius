import { Camera, Cpu, Save, ChevronRight } from "lucide-react";

const steps = [
  { step: "1", icon: Camera, title: "Scan or Search", desc: "Point your camera at a card or type a name. We identify it instantly from every set ever printed.", accent: "bg-primary/10" },
  { step: "2", icon: Cpu, title: "AI Analyzes & Builds", desc: "Our engine evaluates synergies, ratios, and live meta data to assemble an optimized deck list.", accent: "bg-primary/10" },
  { step: "3", icon: Save, title: "Save, Export & Win", desc: "One tap to save. Export to clipboard or share with teammates. Take it to locals or ladder.", accent: "bg-primary/10" },
];

const HowItWorksSection = () => (
  <section className="border-t bg-card/30 py-24">
    <div className="container">
      <div className="mb-14 text-center">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">How It Works</p>
        <h2 className="text-3xl font-bold tracking-tight md:text-4xl">From scan to tournament-ready in 60 seconds</h2>
        <p className="mt-3 text-muted-foreground">No setup. No learning curve. Just results.</p>
      </div>

      <div className="mx-auto grid max-w-4xl gap-0 md:grid-cols-3">
        {steps.map((s, i) => (
          <div key={s.step} className="relative flex flex-col items-center px-6 py-6 text-center">
            {/* Connector line */}
            {i < steps.length - 1 && (
              <div className="absolute right-0 top-1/2 hidden -translate-y-1/2 md:block">
                <ChevronRight className="h-5 w-5 text-border" />
              </div>
            )}

            {/* Step number ring */}
            <div className="relative mb-5">
              <div className={`flex h-16 w-16 items-center justify-center rounded-2xl ${s.accent}`}>
                <s.icon className="h-7 w-7 text-primary" />
              </div>
              <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-sm">
                {s.step}
              </span>
            </div>

            <h3 className="mb-1.5 text-base font-semibold">{s.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default HowItWorksSection;
