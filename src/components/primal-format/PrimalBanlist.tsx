import React, { useState } from "react";
import { Search, Filter, Database, Sparkles, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
    FORBIDDEN_CARDS, 
    LIMITED_CARDS, 
    UNLIMITED_CARDS, 
    PrimalCard 
} from "@/utils/primalData";
import { CardPreviewClick } from "@/components/CardPreviewClick";

export const PrimalBanlist = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const [typeFilter, setTypeFilter] = useState("All");

    const filterCards = (cards: PrimalCard[]) => {
        return cards.filter(card => {
            const matchesSearch = card.name.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesType = typeFilter === "All" || card.type === typeFilter;
            return matchesSearch && matchesType;
        });
    };

    const renderCardList = (cards: PrimalCard[], status: string) => {
        const filtered = filterCards(cards);

        if (filtered.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
                    <Database className="mb-2 h-10 w-10 opacity-20" />
                    <p>No cards found matching your criteria</p>
                </div>
            );
        }

        return (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((card, index) => (
                    <Card key={index} className="overflow-hidden border-border/50 bg-card/40 backdrop-blur-sm transition-all hover:border-primary/50 hover:shadow-lg">
                        <CardHeader className="p-4 pb-2">
                            <div className="flex items-start justify-between">
                                <CardPreviewClick cardName={card.name}>
                                    <CardTitle className="text-sm font-bold tracking-tight">{card.name}</CardTitle>
                                </CardPreviewClick>
                                <Badge
                                    variant={status === "Forbidden" ? "destructive" : status === "Limited" ? "secondary" : "default"}
                                    className="text-[10px] uppercase"
                                >
                                    {status}
                                </Badge>
                            </div>
                            <CardDescription className="text-[11px] font-medium text-primary/70">{card.type}</CardDescription>
                        </CardHeader>
                        <CardContent className="p-4 pt-0">
                            {card.notes && (
                                <p className="mt-2 text-[12px] leading-tight text-muted-foreground italic">
                                    &quot;{card.notes}&quot;
                                </p>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </div>
        );
    };

    return (
        <section className="container py-24">
            <div className="mb-12 text-center">
                <h2 className="text-4xl font-bold tracking-tight">The Banlist Registry</h2>
                <p className="mt-4 text-muted-foreground">Search and filter cards affected by the Primal laws compared to Advanced.</p>
            </div>

            <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground/50" />
                    <Input
                        placeholder="Search the Primal registry..."
                        className="h-12 pl-12 rounded-2xl border-border/40 bg-card/50 backdrop-blur-xl"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="flex items-center gap-3 overflow-x-auto pb-2 md:pb-0">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    <Tabs defaultValue="All" className="w-auto" onValueChange={setTypeFilter}>
                        <TabsList className="bg-muted/30 p-1 border border-border/40 rounded-xl">
                            {["All", "Effect", "Fusion", "Xyz", "Spell", "Trap"].map(type => (
                                <TabsTrigger key={type} value={type} className="px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                                    {type}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </Tabs>
                </div>
            </div>

            <Tabs defaultValue="forbidden" className="w-full">
                <TabsList className="mb-12 grid w-full grid-cols-3 max-w-3xl mx-auto rounded-2xl bg-muted/20 p-1.5 border border-border/40 backdrop-blur-xl">
                    <TabsTrigger value="forbidden" className="h-12 rounded-xl text-sm font-bold data-[state=active]:bg-destructive data-[state=active]:text-white shadow-sm">
                        Forbidden ({filterCards(FORBIDDEN_CARDS).length})
                    </TabsTrigger>
                    <TabsTrigger value="limited" className="h-12 rounded-xl text-sm font-bold data-[state=active]:bg-secondary data-[state=active]:text-secondary-foreground shadow-sm">
                        Limited ({filterCards(LIMITED_CARDS).length})
                    </TabsTrigger>
                    <TabsTrigger value="unlimited" className="h-12 rounded-xl text-sm font-bold data-[state=active]:bg-emerald-500 data-[state=active]:text-white shadow-sm">
                        <Sparkles className="mr-2 h-4 w-4" />
                        Unlimited ({filterCards(UNLIMITED_CARDS).length})
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="forbidden" className="focus-visible:outline-none">
                    {renderCardList(FORBIDDEN_CARDS, "Forbidden")}
                </TabsContent>
                <TabsContent value="limited" className="focus-visible:outline-none">
                    {renderCardList(LIMITED_CARDS, "Limited")}
                </TabsContent>
                <TabsContent value="unlimited" className="focus-visible:outline-none">
                    <div className="mb-6 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 flex items-center gap-3">
                        <AlertCircle className="h-5 w-5 text-blue-500" />
                        <p className="text-sm text-blue-900/80 dark:text-blue-200">
                            These cards are <strong>Unlimited</strong> in Primal but are banned or restricted in Advanced format.
                        </p>
                    </div>
                    {renderCardList(UNLIMITED_CARDS, "Unlimited")}
                </TabsContent>
            </Tabs>
        </section>
    );
};
