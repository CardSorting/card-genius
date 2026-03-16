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
  { icon: Heart, title: "Community First", desc: "We build for the player community. Every feature starts with real feedback from TCG enthusiasts." },
  { icon: Target, title: "Precision Engineering", desc: "Our systems don't just suggest — they reason through card interactions like a championship-level player." },
  { icon: Globe, title: "Accessible to All", desc: "From casual collectors to competitive grinders, CardVault scales to your playstyle." },
  { icon: Zap, title: "Always Evolving", desc: "New sets, new metas, new features. We ship updates weekly to stay ahead of the game." },
];

const team = [
  { name: "Alex Chen", role: "Founder & CEO", bio: "Former competitive MTG player turned product builder. 15 years in TCG." },
  { name: "Sarah Kim", role: "Head of Engineering", bio: "ML engineer passionate about game theory and pattern recognition systems." },
  { name: "Marcus Rivera", role: "Lead Engineer", bio: "Full-stack developer and Pokémon TCG judge. Ships code and prizes." },
  { name: "Yuki Tanaka", role: "Design Lead", bio: "UX designer and Yu-Gi-Oh! enthusiast. Makes complex tools feel simple." },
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
        { value: `${(cards?.length || 0).toLocaleString()}+`, label: "Cards Tracked" },
        { value: `${(decks?.length || 0).toLocaleString()}+`, label: "Decks Built" },
        { value: "99.9%", label: "System Guard" },
      ];
    },
  });

  const displayStats = statsData || [
    { value: "...", label: "Active Players" },
    { value: "...", label: "Cards Tracked" },
    { value: "...", label: "Decks Built" },
    { value: "99.9%", label: "System Guard" },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SeoHead title="About PlayMoreTCG — Our Mission & Team" description="Learn about PlayMoreTCG, the team behind the leading TCG collection manager and deck builder for Pokémon, MTG, and Yu-Gi-Oh! players." ogUrl="https://playmoretcg.com/about" />
      <PublicNavbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="container relative py-20 text-center md:py-28">
          <Badge variant="secondary" className="mb-4 px-3 py-1 text-xs">
            <Sparkles className="mr-1 inline h-3 w-3" /> Our Story
          </Badge>
          <h1 className="mx-auto max-w-2xl text-4xl font-extrabold tracking-tight md:text-5xl">
            Built by Players, <span className="text-primary">for Players</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
            PlayMoreTCG started as a weekend project by a group of friends tired of spreadsheets and scattered apps. Today, it's the all-in-one TCG platform we always wanted.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="border-t bg-card/30 py-16">
        <div className="container">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {displayStats.map((s) => (
              <div key={s.label} className="text-center group">
                <p className="text-3xl font-extrabold text-primary md:text-4xl group-hover:scale-110 transition-transform duration-300">
                  {statsLoading ? <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary/40" /> : s.value}
                </p>
                <p className="mt-1 text-sm text-muted-foreground uppercase tracking-tighter font-black opacity-60">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="border-t py-20">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">Our Mission</h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              We believe every TCG player deserves pro-level tools. Whether you're cracking your first booster pack or tuning a deck for regionals, PlayMoreTCG gives you the intelligence edge — powered by systems that understand the game as deeply as you do.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="border-t bg-card/30 py-20">
        <div className="container">
          <h2 className="mb-12 text-center text-3xl font-bold tracking-tight">What Drives Us</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => (
              <Card key={v.title} className="border-border/50 bg-card/60 backdrop-blur-sm">
                <CardContent className="pt-6">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <v.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-semibold">{v.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{v.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="border-t py-20">
        <div className="container">
          <h2 className="mb-12 text-center text-3xl font-bold tracking-tight">Meet the Team</h2>
          <div className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((t) => (
              <div key={t.name} className="text-center">
                <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                  <Users className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="font-semibold">{t.name}</h3>
                <p className="text-xs text-primary">{t.role}</p>
                <p className="mt-1 text-xs text-muted-foreground">{t.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t bg-card/30 py-16">
        <div className="container text-center">
          <h2 className="text-2xl font-bold tracking-tight">Join the PlayMoreTCG Community</h2>
          <p className="mt-2 text-muted-foreground">Start building your collection today.</p>
          <Link to="/auth" className="mt-6 inline-block">
            <Button size="lg" className="gap-2 px-8">
              Get Started Free <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

export default About;
