import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldAlert, Zap, Info } from "lucide-react";
import { PRIMAL_RULES } from "@/utils/primalData";

export const PrimalLaws = () => {
    return (
        <section className="bg-card/30 py-20 backdrop-blur-sm">
            <div className="container">
                <div className="mb-12 text-center">
                    <h2 className="text-3xl font-black tracking-tight md:text-5xl uppercase italic">The Primal Laws</h2>
                    <div className="mx-auto mt-4 h-1 w-24 rounded-full bg-primary" />
                </div>

                <div className="grid gap-8 md:grid-cols-3">
                    <Card className="relative overflow-hidden border-primary/20 bg-primary/5">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <ShieldAlert className="h-20 w-20" />
                        </div>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Badge variant="destructive" className="h-8 w-8 rounded-full p-0 flex items-center justify-center text-lg">1</Badge>
                                The Summoning Cap
                              </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-2xl font-black text-primary">MAX 6 SPECIAL SUMMONS</p>
                            <p className="mt-2 text-sm text-muted-foreground italic">Per player, per turn.</p>
                        </CardContent>
                    </Card>

                    <Card className="relative overflow-hidden border-purple-500/20 bg-purple-500/5">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <Zap className="h-20 w-20" />
                        </div>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Badge className="h-8 w-8 rounded-full p-0 flex items-center justify-center text-lg bg-purple-600">2</Badge>
                                The Link Exception
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-xl font-bold">LINK SUMMONS = FREE</p>
                            <p className="mt-2 text-sm text-muted-foreground">Performing a Link Summon does NOT count toward the 6-summon limit.</p>
                        </CardContent>
                    </Card>

                    <Card className="relative overflow-hidden border-blue-500/20 bg-blue-500/5">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <Info className="h-20 w-20" />
                        </div>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Badge className="h-8 w-8 rounded-full p-0 flex items-center justify-center text-lg bg-blue-600">3</Badge>
                                Design Goal
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm leading-relaxed text-muted-foreground">
                                {PRIMAL_RULES.description}
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </section>
    );
};
