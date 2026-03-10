import React from "react";
import { Target, Swords, History, Sparkles } from "lucide-react";
import { CardPreviewClick } from "@/components/CardPreviewClick";

export const PrimalBenefits = () => {
    return (
        <section className="container py-24">
            <div className="mb-16 flex flex-col items-center text-center">
                <h2 className="text-4xl font-black tracking-tight sm:text-6xl">WHY PLAY PRIMAL?</h2>
                <p className="mt-4 max-w-2xl text-lg text-muted-foreground italic">Designed for duelists who love the game, but hate the waiting.</p>
            </div>

            <div className="grid gap-6 md:grid-cols-6 md:grid-rows-2">
                {/* Benefit 1 */}
                <div className="group col-span-3 row-span-1 flex flex-col justify-between overflow-hidden rounded-[32px] border border-emerald-500/20 bg-emerald-500/5 p-8 transition-all hover:bg-emerald-500/10">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-600 shadow-sm">
                        <Target className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="mt-6 text-2xl font-bold italic">No Turn 0 Wins</h3>
                        <p className="mt-2 text-muted-foreground">The summon cap and banlist eliminate FTK (First Turn Kill) strategies, ensuring you always get to play.</p>
                    </div>
                </div>

                {/* Benefit 2 */}
                <div className="group col-span-3 md:col-span-3 row-span-1 flex flex-col justify-between overflow-hidden rounded-[32px] border border-primary/20 bg-primary/5 p-8 transition-all hover:bg-primary/10">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/20 text-primary shadow-sm">
                        <Swords className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="mt-6 text-2xl font-bold italic">Reclaimed Legends</h3>
                        <div className="mt-2 text-muted-foreground italic">
                            Play with iconic cards like {' '}
                            <CardPreviewClick cardName="Pot of Greed">
                                <span className="font-semibold text-primary/80 decoration-dotted underline-offset-4 hover:underline">Pot of Greed</span>
                            </CardPreviewClick>
                            {' '} and {' '}
                            <CardPreviewClick cardName="Graceful Charity">
                                <span className="font-semibold text-primary/80 decoration-dotted underline-offset-4 hover:underline">Graceful Charity</span>
                            </CardPreviewClick>
                            {' '} alongside modern decks.
                        </div>
                    </div>
                </div>

                {/* Benefit 3 */}
                <div className="group col-span-3 md:col-span-2 row-span-1 flex flex-col justify-between overflow-hidden rounded-[32px] border border-blue-500/20 bg-blue-500/5 p-8 transition-all hover:bg-blue-500/10">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/20 text-blue-500 shadow-sm text-center">
                        <History className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="mt-6 text-2xl font-bold italic">Short Turns</h3>
                        <p className="mt-2 text-muted-foreground">Matches are fast-paced with an emphasis on tactical trading.</p>
                    </div>
                </div>

                {/* Benefit 4 */}
                <div className="group col-span-3 md:col-span-4 row-span-1 flex flex-col justify-between overflow-hidden rounded-[32px] border border-purple-500/20 bg-purple-500/5 p-8 transition-all hover:bg-purple-500/10">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/20 text-purple-600 shadow-sm">
                        <Sparkles className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="mt-6 text-2xl font-bold italic">True Skill Expression</h3>
                        <p className="mt-2 text-muted-foreground">Success is measured by how you navigate your 6 summons, not by how many three-card combos you memorized from a wiki.</p>
                    </div>
                </div>
            </div>
        </section>
    );
};
