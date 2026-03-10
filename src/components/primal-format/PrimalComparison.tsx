import React from "react";
import { ZapOff, ShieldCheck, History, Scale } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const PrimalComparison = () => {
    return (
        <>
            {/* Why Primal? Visual Story */}
            <section className="container py-24">
                <div className="flex flex-col items-center gap-16 lg:flex-row lg:items-start">
                    <div className="flex-1">
                        <h2 className="text-4xl font-extrabold tracking-tight md:text-5xl">The Duelist's Dilemma</h2>
                        <p className="mt-8 text-xl leading-relaxed text-muted-foreground">
                            Standard Advanced TCG has evolved into a realm of infinite loops and unbreakable boards.
                            <span className="text-primary font-semibold"> Primal Format</span> was born from the need to return to the essence of dueling:
                            <span className="italic"> interaction, resource management, and strategic patience.</span>
                        </p>

                        <div className="mt-12 space-y-8">
                            {[
                                {
                                    icon: <ZapOff className="h-6 w-6 text-orange-500" />,
                                    title: "Endless Combos",
                                    desc: "Standard games often end on Turn 1 before you even draw a card."
                                },
                                {
                                    icon: <ShieldCheck className="h-6 w-6 text-blue-500" />,
                                    title: "The Solution",
                                    desc: "A hard cap on summons forces players to choose their path wisely."
                                },
                                {
                                    icon: <History className="h-6 w-6 text-emerald-500" />,
                                    title: "Reclaiming the Past",
                                    desc: "Older, strategic cards become viable again without power creep."
                                }
                            ].map((item, i) => (
                                <div key={i} className="flex items-start gap-4">
                                    <div className="mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-card border border-border/50 shadow-sm">
                                        {item.icon}
                                    </div>
                                    <div>
                                        <h4 className="text-lg font-bold">{item.title}</h4>
                                        <p className="text-muted-foreground">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="relative flex-1">
                        <div className="group relative aspect-square overflow-hidden rounded-[40px] border border-border/40 bg-card p-2 shadow-2xl">
                            <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 via-transparent to-purple-500/10" />
                            <div className="flex h-full flex-col items-center justify-center space-y-6 text-center">
                                <Scale className="h-24 w-24 text-primary animate-float" />
                                <div className="px-12">
                                    <h3 className="text-3xl font-black italic">PRIMITIVE BALANCE</h3>
                                    <p className="mt-4 text-muted-foreground">
                                        "In the Primal Era, even the smallest monster can change the course of history."
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">Skill {">"} Speed</Badge>
                                    <Badge variant="secondary" className="bg-purple-500/10 text-purple-500 hover:bg-purple-500/20">Board {">"} Hand</Badge>
                                </div>
                            </div>
                        </div>
                        {/* Decorative elements */}
                        <div className="absolute -top-6 -right-6 h-24 w-24 rounded-full bg-primary/20 blur-2xl" />
                        <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl" />
                    </div>
                </div>
            </section>

            {/* Comparison Table */}
            <section className="bg-muted/30 py-24 backdrop-blur-md border-y border-border/40">
                <div className="container">
                    <div className="mb-16 text-center">
                        <h2 className="text-4xl font-black tracking-tighter sm:text-5xl uppercase">Advanced TCG <span className="text-muted-foreground/50 mx-2">VS</span> Primal</h2>
                        <p className="mt-4 text-muted-foreground">Quick reference for the major format shifts.</p>
                    </div>

                    <div className="overflow-hidden rounded-[32px] border border-border/40 bg-card shadow-xl">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-border/40 bg-muted/50">
                                    <th className="px-8 py-6 text-sm font-black uppercase tracking-widest">Rule / Concept</th>
                                    <th className="px-8 py-6 text-sm font-black uppercase tracking-widest text-orange-500">Standard TCG</th>
                                    <th className="px-8 py-6 text-sm font-black uppercase tracking-widest text-primary">Primal Format</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/40 text-sm md:text-base">
                                {[
                                    { rule: "Summon Cycle", std: "Infinite (Limited by Deck)", prl: "Max 6 Special Summons" },
                                    { rule: "Link Summons", std: "Count toward Summons", prl: "Completely Free / No Count" },
                                    { rule: "Floodgates", std: "Mostly Legal / Active", prl: "Aggressively Banned" },
                                    { rule: "Turn Duration", std: "10-20 Minutes (T1)", prl: "3-5 Minutes (Interactive)" },
                                    { rule: "Card Impact", std: "Hyper-Specific Engines", prl: "Generic & Toolboxing Focus" },
                                    { rule: "Metagame", std: "Tier 0 / Solitaire Boards", prl: "Diverse / High Interaction" }
                                ].map((row, i) => (
                                    <tr key={i} className="transition-colors hover:bg-muted/20">
                                        <td className="px-8 py-6 font-bold">{row.rule}</td>
                                        <td className="px-8 py-6 text-muted-foreground">{row.std}</td>
                                        <td className="px-8 py-6 text-primary font-semibold">{row.prl}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>
        </>
    );
};
