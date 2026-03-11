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
    slug: "expert-deck-building-guide",
    title: "How Our Systems Build Championship-Level Decks",
    excerpt: "A deep dive into the reasoning engine behind PlayMoreTCG's Auto Suggest and Freestyle deck builder modes.",
    category: "Product",
    date: "Feb 8, 2026",
    readTime: "6 min read",
  },
  {
    slug: "pokemon-tcg-meta-update",
    title: "Pokémon TCG Meta Update: Stellar Crown Impact",
    excerpt: "Breaking down the top-performing archetypes after Stellar Crown's release and how PlayMoreTCG helps you adapt.",
    category: "Meta Analysis",
    date: "Feb 3, 2026",
    readTime: "8 min read",
  },
  {
    slug: "yugioh-ratio-science",
    title: "Yu-Gi-Oh! Ratio Science: The Math Behind 40-Card Perfection",
    excerpt: "Why competitive players obsess over card ratios and how our engine applies starter density calculations.",
    category: "Strategy",
    date: "Jan 28, 2026",
    readTime: "7 min read",
  },
  {
    slug: "mtg-mana-math",
    title: "Frank Karsten's Mana Math, Automated",
    excerpt: "How PlayMoreTCG uses color pip analysis and probability models to build perfectly balanced MTG mana bases.",
    category: "Strategy",
    date: "Jan 20, 2026",
    readTime: "5 min read",
  },
  {
    slug: "collection-management-tips",
    title: "5 Tips for Managing a Growing Card Collection",
    excerpt: "From scanning best practices to organization strategies, here's how to keep your collection under control.",
    category: "Tips",
    date: "Jan 14, 2026",
    readTime: "4 min read",
  },
  {
    slug: "multi-game-support-launch",
    title: "Now Supporting Three Games: MTG & Yu-Gi-Oh! Join Pokémon",
    excerpt: "PlayMoreTCG expands beyond Pokémon TCG with full support for Magic: The Gathering and Yu-Gi-Oh!",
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
    <SeoHead title="PlayMoreTCG Blog — TCG News, Guides & Meta Updates" description="Stay up to date with trading card game news, deck building guides, meta analysis, and PlayMoreTCG product updates." ogUrl="https://playmoretcg.com/blog" />
    <PublicNavbar />

    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
      <div className="container relative py-20 text-center md:py-28">
        <Badge variant="secondary" className="mb-4 px-3 py-1 text-xs">Insights & Updates</Badge>
        <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
          The PlayMoreTCG <span className="text-primary">Blog</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
          Strategy guides, meta analysis, product updates, and tips to level up your game.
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
