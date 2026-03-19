import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { type ReferenceCard } from "@/hooks/useReferenceSearch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import {
    ChevronLeft,
    Loader2,
    Plus,
    ShoppingCart,
    TrendingUp,
    Info,
    Layers,
    ShieldCheck
} from "lucide-react";
import { useCollection } from "@/hooks/useCollection";
import { useToast } from "@/hooks/use-toast";

export default function CatalogDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addCard } = useCollection();
    const { toast } = useToast();

    const { data: card, isLoading } = useQuery({
        queryKey: ["catalog-card", id],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("reference_cards")
                .select("*")
                .eq("id", id)
                .single();
            if (error) throw error;
            return data as unknown as ReferenceCard;
        },
        enabled: !!id,
    });

    const handleAdd = () => {
        if (!card) return;
        addCard.mutate({
            card_id: card.external_id,
            card_name: card.name,
            card_image_url: card.image_url || "",
            card_set: card.set_name,
            card_number: card.collector_number,
            card_type: card.type_line,
            rarity: card.rarity,
            market_price: card.market_price,
            quantity: 1,
        }, {
            onSuccess: () => {
                toast({ title: "Added to Collection", description: `${card.name} has been added.` });
            }
        });
    };

    const formatPrice = (price: number | null) => {
        return price ? `$${price.toFixed(2)}` : "N/A";
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-black">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!card) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-black gap-4">
                <p className="text-white/40 font-black uppercase tracking-widest">Card not found</p>
                <Button onClick={() => navigate(-1)}>Go Back</Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black text-white flex flex-col pb-20">
            {/* Header */}
            <div className="p-4 flex items-center gap-4 border-b border-white/10 sticky top-0 bg-black/80 backdrop-blur-xl z-20">
                <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-full hover:bg-white/10">
                    <ChevronLeft className="h-6 w-6" />
                </Button>
                <div className="flex-1 min-w-0">
                    <h1 className="text-lg font-black uppercase tracking-tight truncate">{card.name}</h1>
                    <p className="text-[10px] text-white/40 font-black uppercase tracking-widest truncate">
                        {card.set_name} • #{card.collector_number}
                    </p>
                </div>
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 font-black uppercase text-[10px]">
                    {card.game}
                </Badge>
            </div>

            <div className="p-4 md:flex md:gap-8 max-w-6xl mx-auto w-full">
                {/* Card Image */}
                <div className="md:w-1/3 space-y-4">
                    <div className="aspect-[3/4] rounded-2xl overflow-hidden glass-panel shadow-2xl relative group">
                        <img
                            src={card.image_url || ""}
                            alt={card.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>

                    <Button onClick={handleAdd} className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-black font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20">
                        <Plus className="mr-2 h-5 w-5" /> Add to Collection
                    </Button>

                    <Button variant="outline" className="w-full h-14 rounded-2xl border-white/10 font-black uppercase tracking-widest text-xs bg-white/5">
                        <ShoppingCart className="mr-2 h-4 w-4" /> Marketplace Listings
                    </Button>
                </div>

                {/* Card Details */}
                <div className="md:flex-1 mt-8 md:mt-0 space-y-8">
                    {/* Price Guide */}
                    <section className="space-y-4">
                        <div className="flex items-center gap-2 mb-2">
                            <TrendingUp className="h-4 w-4 text-emerald-400" />
                            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/60">Price Guide</h3>
                        </div>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                            {[
                                { label: "Market Price", value: formatPrice(card.market_price), color: "text-emerald-400" },
                                { label: "Low Price", value: formatPrice(card.low_price) },
                                { label: "Mid Price", value: formatPrice(card.mid_price) },
                                { label: "High Price", value: formatPrice(card.high_price) },
                            ].map((p, idx) => (
                                <Card key={idx} className="bg-white/5 border-white/10 rounded-2xl overflow-hidden">
                                    <CardContent className="p-4">
                                        <p className="text-[9px] font-black uppercase tracking-widest text-white/30 mb-1">{p.label}</p>
                                        <p className={`text-xl font-black ${p.color || "text-white"}`}>{p.value}</p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </section>

                    {/* Card Info */}
                    <section className="space-y-4 bg-white/5 rounded-2xl p-6 border border-white/10">
                        <div className="flex items-center gap-2 mb-4">
                            <Info className="h-4 w-4 text-primary" />
                            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/60">Card Information</h3>
                        </div>

                        <div className="grid grid-cols-2 gap-y-6 gap-x-12">
                            <div className="space-y-1">
                                <span className="text-[8px] font-black uppercase text-white/20 block">Rarity</span>
                                <span className="text-xs font-bold uppercase">{card.rarity || "N/A"}</span>
                            </div>
                            <div className="space-y-1">
                                <span className="text-[8px] font-black uppercase text-white/20 block">Type</span>
                                <span className="text-xs font-bold uppercase">{card.type_line || "N/A"}</span>
                            </div>
                            {card.mana_cost && (
                                <div className="space-y-1">
                                    <span className="text-[8px] font-black uppercase text-white/20 block">Cost</span>
                                    <span className="text-xs font-bold uppercase">{card.mana_cost}</span>
                                </div>
                            )}
                            {card.atk !== undefined && (
                                <div className="space-y-1">
                                    <span className="text-[8px] font-black uppercase text-white/20 block">ATK / DEF</span>
                                    <span className="text-xs font-bold uppercase">{card.atk} / {card.def}</span>
                                </div>
                            )}
                        </div>

                        <Separator className="bg-white/5 my-6" />

                        <div className="space-y-2">
                            <span className="text-[8px] font-black uppercase text-white/20 block">Oracle Text</span>
                            <p className="text-xs text-white/70 leading-relaxed font-medium">
                                {card.oracle_text || "No text available."}
                            </p>
                        </div>
                    </section>

                    {/* Versions */}
                    <section className="space-y-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Layers className="h-4 w-4 text-blue-400" />
                            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/60">Printings & Versions</h3>
                        </div>
                        <div className="flex flex-col gap-2">
                            <Card className="bg-white/5 border-white/10 hover:bg-white/10 transition-colors cursor-pointer rounded-xl">
                                <CardContent className="p-3 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-8 rounded bg-black/40 overflow-hidden shrink-0">
                                            <img src={card.image_url || ""} className="w-full h-full object-cover" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black uppercase">{card.set_name}</p>
                                            <p className="text-[8px] font-bold text-white/30 uppercase tracking-widest">{card.rarity} · #{card.collector_number}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs font-black text-emerald-400">{formatPrice(card.market_price)}</p>
                                        <p className="text-[8px] font-black uppercase text-white/20">Market</p>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </section>

                    {/* Authentication & Security */}
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-primary/5 border border-primary/10">
                        <ShieldCheck className="h-6 w-6 text-primary" />
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-primary">Sovereign Identification</p>
                            <p className="text-[8px] font-bold text-primary/60 uppercase">This card has been verified by our internal pricing index and catalog data.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
