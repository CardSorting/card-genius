import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export const PrimalHero = () => {
    return (
        <section className="relative overflow-hidden pt-24 pb-20 md:pt-36 md:pb-32">
            {/* Enhanced Background */}
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(mix(var(--primary),transparent,0.8)_0%,transparent_100%)] opacity-30" />
            <div className="absolute top-0 left-0 right-0 -z-10 h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] dark:invert" />
            <div className="absolute top-1/4 left-1/4 -z-10 h-96 w-96 animate-pulse rounded-full bg-primary/10 blur-[120px]" />
            <div className="absolute bottom-1/4 right-1/4 -z-10 h-[500px] w-[500px] animate-pulse rounded-full bg-purple-600/10 blur-[150px]" />

            <div className="container relative">
                <div className="flex flex-col items-center text-center">
                    <Badge variant="outline" className="mb-8 animate-in fade-in slide-in-from-bottom-4 duration-1000 border-primary/40 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary backdrop-blur-xl">
                        <Sparkles className="mr-2 h-4 w-4 fill-primary/20" />
                        Evolution of the Match
                    </Badge>

                    <h1 className="mb-8 max-w-4xl text-6xl font-black leading-[0.9] tracking-tighter sm:text-7xl md:text-8xl lg:text-9xl">
                        DOMINATE THE <br className="hidden md:block" />
                        <span className="relative inline-block">
                            <span className="absolute -inset-2 block skew-y-1 bg-primary/10 blur-xl" />
                            <span className="relative bg-gradient-to-r from-primary via-purple-500 to-blue-600 bg-clip-text text-transparent">
                                PRIMAL ERA
                            </span>
                        </span>
                    </h1>

                    <p className="mx-auto max-w-2xl text-xl font-medium leading-relaxed text-muted-foreground/90 md:text-2xl">
                        A fan-made format where strategy triumphs over summoning. <br className="hidden md:block" />
                        Limit the chaos, master the interaction, and reclaim the field.
                    </p>

                    <div className="mt-12 flex flex-wrap justify-center gap-6">
                        <Button asChild size="lg" className="h-14 rounded-2xl bg-primary px-10 text-lg font-bold shadow-xl shadow-primary/20 transition-all hover:scale-105 hover:bg-primary/90">
                            <Link to="/dashboard/decks/auto-builder">
                                Build Your Deck <ArrowRight className="ml-2 h-5 w-5" />
                            </Link>
                        </Button>
                        <Button asChild size="lg" variant="outline" className="h-14 rounded-2xl border-border/60 bg-background/50 px-10 text-lg font-bold backdrop-blur-xl transition-all hover:bg-muted/50">
                            <Link to="/dashboard/decks/community">
                                Browse The Meta
                            </Link>
                        </Button>
                    </div>

                    <PrimalStats />
                </div>
            </div>
        </section>
    );
};

const PrimalStats = () => {
    return (
        <div className="mt-20 grid w-full max-w-4xl grid-cols-2 gap-4 rounded-3xl border border-border/40 bg-card/30 p-6 backdrop-blur-2xl md:grid-cols-4">
            <div className="flex flex-col items-center border-r border-border/40 last:border-0">
                <span className="text-3xl font-black text-primary">6</span>
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Summons Max</span>
            </div>
            <div className="flex flex-col items-center border-r border-border/40 last:border-0 md:border-r">
                <span className="text-3xl font-black text-purple-500">∞</span>
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Links Free</span>
            </div>
            <div className="flex flex-col items-center border-r border-border/40 last:border-0 md:border-r">
                <span className="text-3xl font-black text-blue-500">120+</span>
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Banned Swaps</span>
            </div>
            <div className="flex flex-col items-center last:border-0">
                <span className="text-3xl font-black text-emerald-500">100%</span>
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Skill Focus</span>
            </div>
        </div>
    );
};
