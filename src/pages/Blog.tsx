import { Link } from "react-router-dom";
import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Clock } from "lucide-react";
import SeoHead from "@/components/SeoHead";

const posts = [
  {
    slug: "championship-deck-architecture",
    title: "How Our Engine Architectures Championship-Level Builds",
    excerpt: "A technical breakdown of the heuristics behind PlayMoreTCG's Auto Suggest and Strategy Fusion engine modes.",
    category: "Product",
    date: "Feb 8, 2026",
    readTime: "6 min read",
  },
  {
    slug: "tcg-meta-shift-analysis",
    title: "Meta Shift Analysis: Navigating the Post-Banlist Landscape",
    excerpt: "Breaking down the Tier 1 archetypes after the latest meta updates and how PlayMoreTCG identifies the next rogue threat.",
    category: "Meta Analysis",
    date: "Feb 3, 2026",
    readTime: "8 min read",
  },
  {
    slug: "tcg-ratio-science",
    title: "TCG Ratio Science: The Math Behind Deck Perfection",
    excerpt: "Why competitive players obsess over card ratios and how our engine applies starter density and consistency probability calculations.",
    category: "Strategy",
    date: "Jan 28, 2026",
    readTime: "7 min read",
  },
  {
    slug: "archetype-synergy-extraction",
    title: "Archetype Synergy Extraction: Fusing Engines for Maximum Power",
    excerpt: "How PlayMoreTCG identifies non-obvious bridges between engine pieces to create high-synergy rogue builds.",
    category: "Strategy",
    date: "Jan 20, 2026",
    readTime: "5 min read",
  },
  {
    slug: "vault-management-efficiency",
    title: "5 Protocols for High-Efficiency Collection Management",
    excerpt: "From professional scanning workflows to marketplace valuation tracking, here's how to master your duelist inventory.",
    category: "Tips",
    date: "Jan 14, 2026",
    readTime: "4 min read",
  },
  {
    slug: "playmoretcg-launch",
    title: "The Vision for PlayMoreTCG: Absolute Precision in Gaming",
    excerpt: "Why we've evolved to become a dedicated, high-performance engine for the competitive TCG community.",
    category: "Announcement",
    date: "Jan 7, 2026",
    readTime: "3 min read",
  },
];

const categoryColors: Record<string, string> = {
  Product: "bg-primary/10 text-primary",
  "Meta Analysis": "bg-primary/10 text-primary",
  Strategy: "bg-primary/10 text-primary",
  Tips: "bg-primary/10 text-primary",
  Announcement: "bg-primary/10 text-primary",
};

const Blog = () => (
  <div className="flex min-h-screen flex-col bg-background">
    <SeoHead title="PlayMoreTCG Strategic Blog — TCG Meta, Guides & Engine Updates" description="Professional TCG insights, deck building heuristics, meta analysis, and PlayMoreTCG system updates." ogUrl="https://playmoretcg.com/blog" />
    <PublicNavbar />

    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
      <div className="container relative py-20 text-center md:py-28">
        <Badge variant="secondary" className="mb-4 px-3 py-1 text-xs uppercase tracking-widest font-black">Strategic Intelligence</Badge>
        <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl uppercase italic italic-primary">
          The PlayMoreTCG <span className="text-primary italic">Knowledge Base</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground italic font-medium opacity-80">
          Professional heuristics, meta-shift analysis, and tactical protocols to optimize your competitive edge.
        </p>
      </div>
    </section>

    <section className="border-t py-20">
      <div className="container mx-auto max-w-4xl">
        <div className="grid gap-6 md:grid-cols-2">
          {posts.map((post) => (
            <Card key={post.slug} className="flex flex-col transition-shadow hover:shadow-md">
              <CardHeader className="pb-3">
                <div className="mb-2 flex items-center gap-2">
                  <Badge variant="secondary" className={`text-xs ${categoryColors[post.category] || ""}`}>
                    {post.category}
                  </Badge>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" /> {post.readTime}
                  </span>
                </div>
                <CardTitle className="text-lg leading-snug">{post.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col">
                <p className="flex-1 text-sm text-muted-foreground">{post.excerpt}</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{post.date}</span>
                  <Link to={`/blog/${post.slug}`}>
                    <Button variant="ghost" size="sm" className="gap-1 text-primary">
                      Read More <ArrowRight className="h-3 w-3" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>

    <PublicFooter />
  </div>
);

export default Blog;
