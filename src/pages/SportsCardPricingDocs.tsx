import React from "react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Copy, Terminal, Search, Database, BarChart3, Globe } from "lucide-react";
import { toast } from "sonner";
import SeoHead from "@/components/SeoHead";

const SportsCardPricingDocs = () => {
    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success("Copied to clipboard");
    };

    return (
        <div className="min-h-screen bg-background">
            <SeoHead
                title="Sports Card Pricing API | Free Value Guide | PlayMoreTCG"
                description="The world's first open-data sports card pricing API. Get free, real-time values for Baseball, Basketball, and Football cards."
                ogType="article"
            />
            <div className="container max-w-5xl py-12 px-4 md:px-6">
                <header className="mb-12 space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">Free API</Badge>
                        <Badge variant="outline" className="border-primary/20 text-primary">v1.2</Badge>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
                        Sports Card Pricing API
                    </h1>
                    <p className="text-xl text-muted-foreground max-w-2xl">
                        The world's first open-data price guide for Baseball, Basketball, and Football collectors.
                        Real-time market insights via AI and community verification.
                    </p>
                    <div className="flex flex-wrap gap-4 pt-4">
                        <Button size="lg" className="rounded-full shadow-lg shadow-primary/20" asChild>
                            <a href="#reference">Read API Specs</a>
                        </Button>
                        <Button size="lg" variant="outline" className="rounded-full" asChild>
                            <a href="#seo-schema">SEO URL Schema</a>
                        </Button>
                    </div>
                </header>

                <section id="features" className="grid gap-6 md:grid-cols-3 mb-16">
                    <Card className="border-none shadow-md bg-secondary/30">
                        <CardHeader>
                            <Search className="h-10 w-10 text-blue-500 mb-4" />
                            <CardTitle className="text-lg">Fuzzy Search</CardTitle>
                            <CardDescription>Fast player and set lookups powered by GIN Trigram indexing.</CardDescription>
                        </CardHeader>
                    </Card>
                    <Card className="border-none shadow-md bg-secondary/30">
                        <CardHeader>
                            <Database className="h-10 w-10 text-emerald-500 mb-4" />
                            <CardTitle className="text-lg">Verified Market</CardTitle>
                            <CardDescription>Dynamic source attribution from AI to PlayMoreTCG verified price.</CardDescription>
                        </CardHeader>
                    </Card>
                    <Card className="border-none shadow-md bg-secondary/30">
                        <CardHeader>
                            <Globe className="h-10 w-10 text-purple-500 mb-4" />
                            <CardTitle className="text-lg">Zero Auth</CardTitle>
                            <CardDescription>No API keys required for developers. Open data for everyone.</CardDescription>
                        </CardHeader>
                    </Card>
                </section>

                <section id="seo-schema" className="mb-16 space-y-6">
                    <h2 className="text-3xl font-bold flex items-center gap-2">
                        <Terminal className="h-8 w-8 text-primary" />
                        Perfect SEO URL Schema
                    </h2>
                    <p className="text-muted-foreground">
                        Use these URL patterns in your site structure to dominate search results for sports card pricing.
                    </p>
                    <div className="overflow-x-auto rounded-xl border bg-card/50">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs uppercase bg-secondary/50">
                                <tr>
                                    <th className="px-6 py-4">Resource</th>
                                    <th className="px-6 py-4">Optimized Path</th>
                                    <th className="px-6 py-4">Primary Keywords</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                <tr className="hover:bg-secondary/20 transition-colors">
                                    <td className="px-6 py-4 font-semibold">Pricing API Home</td>
                                    <td className="px-6 py-4 font-mono text-primary">/api/v1/pricing</td>
                                    <td className="px-6 py-4">Sports Card Pricing API</td>
                                </tr>
                                <tr className="hover:bg-secondary/20 transition-colors">
                                    <td className="px-6 py-4 font-semibold">Player Value</td>
                                    <td className="px-6 py-4 font-mono text-primary">/api/v1/pricing/[player-slug]</td>
                                    <td className="px-6 py-4">[Player Name] Card Price</td>
                                </tr>
                                <tr className="hover:bg-secondary/20 transition-colors">
                                    <td className="px-6 py-4 font-semibold">Set Index</td>
                                    <td className="px-6 py-4 font-mono text-primary">/api/v1/pricing/set/[set-name]</td>
                                    <td className="px-6 py-4">Free Sports Card Price Guide</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </section>

                <section id="reference" className="space-y-12">
                    <h2 className="text-3xl font-bold">API Reference</h2>

                    <div className="space-y-6">
                        <div className="flex flex-col gap-2">
                            <h3 className="text-xl font-bold">1. Global Search</h3>
                            <p className="text-muted-foreground italic">Fuzzy search across players, brands, and sets.</p>
                        </div>

                        <div className="bg-zinc-900 rounded-xl p-6 relative group overflow-hidden border border-zinc-800">
                            <div className="absolute top-4 right-4 flex gap-2">
                                <Badge variant="outline" className="text-emerald-400 border-emerald-400/30">GET</Badge>
                                <button
                                    onClick={() => copyToClipboard("https://api.playmoretcg.com/sports-card-api?action=search&q=ohtani")}
                                    className="p-1.5 hover:bg-zinc-800 rounded-md transition-colors text-zinc-400 hover:text-white"
                                >
                                    <Copy size={16} />
                                </button>
                            </div>
                            <code className="text-zinc-300 font-mono text-sm break-all pr-12">
                                https://api.playmoretcg.com/sports-card-api?action=search&q=ohtani
                            </code>
                            <div className="mt-4 pt-4 border-t border-zinc-800">
                                <p className="text-xs text-zinc-500 mb-2 font-mono uppercase tracking-widest underline decoration-zinc-700 underline-offset-4 decoration-2">Query Parameters</p>
                                <ul className="space-y-2 text-sm text-zinc-400 font-mono">
                                    <li><span className="text-blue-400">q</span>: String (Search Term)</li>
                                    <li><span className="text-blue-400">sport</span>: "baseball" | "basketball" | "football"</li>
                                    <li><span className="text-blue-400">limit</span>: Number (1-200)</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="flex flex-col gap-2">
                            <h3 className="text-xl font-bold">2. Card Lookup</h3>
                            <p className="text-muted-foreground italic">Deep individual card data and price history.</p>
                        </div>

                        <div className="bg-zinc-900 rounded-xl p-6 relative group border border-zinc-800">
                            <div className="absolute top-4 right-4 flex gap-2">
                                <Badge variant="outline" className="text-emerald-400 border-emerald-400/30">GET</Badge>
                                <button
                                    onClick={() => copyToClipboard("https://api.playmoretcg.com/sports-card-api?action=lookup&card_key=...")}
                                    className="p-1.5 hover:bg-zinc-800 rounded-md transition-colors text-zinc-400 hover:text-white"
                                >
                                    <Copy size={16} />
                                </button>
                            </div>
                            <code className="text-zinc-300 font-mono text-sm break-all pr-12">
                                https://api.playmoretcg.com/sports-card-api?action=lookup&card_key=[normalized_key]
                            </code>
                        </div>
                    </div>
                </section>

                <footer className="mt-24 pt-12 border-t text-center space-y-4">
                    <p className="text-muted-foreground">
                        The Sports Card Pricing API is a free community service by **PlayMoreTCG**.
                    </p>
                    <div className="flex justify-center gap-6 text-sm">
                        <a href="#" className="hover:text-primary transition-colors underline underline-offset-4">Terms of Service</a>
                        <a href="#" className="hover:text-primary transition-colors underline underline-offset-4">Privacy Policy</a>
                        <a href="#" className="hover:text-primary transition-colors underline underline-offset-4">Github Discussion</a>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default SportsCardPricingDocs;
