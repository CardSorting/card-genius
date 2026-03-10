import React from "react";
import { Rocket, Zap, Users } from "lucide-react";

export const PrimalIntro = () => {
    return (
        <section className="container py-16">
            <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
                <div className="relative aspect-video overflow-hidden rounded-3xl border border-border/50 bg-card shadow-2xl">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-purple-900/40" />
                    <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                        <Rocket className="mb-4 h-16 w-16 text-primary animate-float" />
                        <h3 className="text-2xl font-bold italic">"Nibiru is Angry..."</h3>
                        <p className="mt-4 max-w-md text-sm text-white/70">
                            New readings indicate Nibiru is angry. It has tolerated the disrespect of duelists whose aspirations exceed the balance of power.
                            Now, something primal has emerged from the wreckage.
                        </p>
                    </div>
                </div>
                <div>
                    <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">What is Primal Format?</h2>
                    <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
                        Primal Format is a custom Yu-Gi-Oh! ruleset designed to curb excessive combo strings while preserving the complexity and depth of modern play.
                        By introducing a strict summoning cap and a curated banlist focused on interactive gameplay, Primal encourages players to think strategically about every single move.
                    </p>
                    <div className="mt-8 grid gap-4 sm:grid-cols-2">
                        <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                                <Zap className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h4 className="font-bold">Faster Games</h4>
                                <p className="text-sm text-muted-foreground">Reduced summon loops mean shorter turns and more meaningful actions.</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-500/10">
                                <Users className="h-5 w-5 text-purple-500" />
                            </div>
                            <div>
                                <h4 className="font-bold">High Interaction</h4>
                                <p className="text-sm text-muted-foreground">Focus on back-and-forth playstyles and reactive strategy.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
