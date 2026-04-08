import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";
import SeoHead from "@/components/SeoHead";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users, Target, Heart, Sparkles, ArrowRight,
  Globe, Zap, Loader2
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const values = [
  { icon: Heart, title: "TCG Priority", desc: "We build specifically for the TCG community. Every feature is refined by real competitive feedback." },
  { icon: Target, title: "Strategic Precision", desc: "Our engine doesn't just list cards — it reasons through mechanical complexity and archetypal synergy like a champion." },
  { icon: Globe, title: "Competitive Edge", desc: "From casual locals to international grinders, PlayMoreTCG scales to give you a definitive strategic advantage." },
  { icon: Zap, title: "Meta Responsive", desc: "Ban lists, new booster drops, and meta shifts. We update in real-time to keep you ahead." },
];

const team = [
  { name: "Alex Chen", role: "Founder & Chief Architect", bio: "Veteran TCG player and systems engineer. 15 years tuning the perfect build." },
  { name: "Sarah Kim", role: "Head of AI Intelligence", bio: "Machine learning expert focused on complex game state reasoning and pattern recognition." },
  { name: "Marcus Rivera", role: "Lead Systems Engineer", bio: "Full-stack developer and professional judge. Specializes in tournament compliance." },
  { name: "Yuki Tanaka", role: "Design Principal", bio: "UX designer and archetype enthusiast. Making complex TCG tools feel intuitive." },
];

const About = () => {
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ["platform-stats"],
    queryFn: async () => {
      const { data: players } = await supabase.from("profiles").select("*", { count: "exact", head: true });
      const { data: cards } = await supabase.from("collections").select("*", { count: "exact", head: true });
      const { data: decks } = await supabase.from("decks").select("*", { count: "exact", head: true });

      return [
        { value: `${(players?.length || 0).toLocaleString()}+`, label: "Active Players" },
        { value: `${(cards?.length || 0).toLocaleString()}+`, label: "Cards Cataloged" },
        { value: `${(decks?.length || 0).toLocaleString()}+`, label: "Strategies Analyzed" },
        { value: "99.9%", label: "Vault Security" },
      ];
    },
  });

  const displayStats = statsData || [
    { value: "...", label: "Active Players" },
    { value: "...", label: "Cards Cataloged" },
    { value: "...", label: "Strategies Analyzed" },
    { value: "99.9%", label: "Vault Security" },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SeoHead title="About PlayMoreTCG — Our Mission for the TCG Community" description="Learn about PlayMoreTCG, the team behind the leading multi-game TCG collection manager, AI card scanner, and strategic deck builder." ogUrl="https://playmoretcg.com/about" />
      <PublicNavbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="container relative py-20 text-center md:py-28">
          <Badge variant="secondary" className="mb-4 px-3 py-1 text-xs">
            <Sparkles className="mr-1 inline h-3 w-3" /> The Professional Standard
          </Badge>
          <h1 className="mx-auto max-w-2xl text-4xl font-extrabold tracking-tight md:text-5xl uppercase italic leading-tight">
            Built by Players, <span className="text-primary italic">for the Future of TCGs</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
            PlayMoreTCG was born from a frustration with outdated tools. We built the high-performance engine we needed for our own competitive journeys.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="border-t bg-card/30 py-16">
        <div className="container">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {displayStats.map((s) => (
              <div key={s.label} className="text-center group">
                <p className="text-3xl font-extrabold text-primary md:text-4xl group-hover:scale-110 transition-transform duration-300 italic">
                  {statsLoading ? <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary/40" /> : s.value}
                </p>
                <p className="mt-1 text-[10px] text-muted-foreground uppercase tracking-widest font-black opacity-60">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="border-t py-20">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight uppercase italic">Our Domain Mission</h2>
            <p className="mt-4 text-muted-foreground leading-relaxed text-sm">
              We believe every player deserves professional-grade intelligence. Whether you're cracking your first booster or tuning a 60-card build for a championship, PlayMoreTCG provides the competitive edge through systems that understand TCGs deeply and accurately.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="border-t bg-card/30 py-20">
        <div className="container">
          <h2 className="text-2xl font-bold tracking-tight uppercase italic">Enter the Vault</h2>
          <p className="mt-2 text-muted-foreground text-sm font-medium italic opacity-70">Begin your competitive evolution today.</p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => (
              <Card key={v.title} className="border-border/50 bg-card/60 backdrop-blur-sm shadow-xl">
                <CardContent className="pt-6">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <v.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-bold text-sm tracking-tight">{v.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{v.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="border-t py-20">
        <div className="container">
          <h2 className="mb-12 text-center text-3xl font-bold tracking-tight uppercase italic">Strategic Council</h2>
          <div className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((t) => (
              <div key={t.name} className="text-center group">
                <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-muted border-2 border-transparent group-hover:border-primary/50 transition-all shadow-inner overflow-hidden">
                  <Users className="h-8 w-8 text-muted-foreground/50 group-hover:text-primary transition-colors" />
                </div>
                <h3 className="font-black text-xs uppercase tracking-tight">{t.name}</h3>
                <p className="text-[10px] font-bold text-primary uppercase mt-0.5">{t.role}</p>
                <p className="mt-2 text-[10px] text-muted-foreground italic leading-tight px-4">{t.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t bg-card/30 py-16">
        <div className="container text-center">
          <h2 className="text-2xl font-bold tracking-tight uppercase italic">Enter the Vault</h2>
          <p className="mt-2 text-muted-foreground text-sm font-medium italic opacity-70">Begin your competitive evolution today.</p>
          <Link to="/auth" className="mt-8 inline-block">
            <Button size="lg" className="gap-2 px-10 h-14 rounded-full font-black text-sm uppercase tracking-widest shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all scale-105 active:scale-95">
              Access the Engine <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

export default About;
 About;
