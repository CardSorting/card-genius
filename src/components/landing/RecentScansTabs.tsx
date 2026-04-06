import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Skull, Scan, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";


interface ScanItem {
    id: string;
    card_name: string;
    card_image_url?: string;
    card_set?: string;
    card_number?: string;
    estimated_usd?: number;
    created_at: string;
}

const RecentScansTabs = () => {
    const [scans, setScans] = useState<ScanItem[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchScans = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from("global_scans" as any)
                .select("*")
                .eq("game", "yugioh")
                .order("created_at", { ascending: false })
                .limit(8);

            if (error) throw error;
            setScans((data as any) || []);
        } catch (err) {
            console.error("Error fetching scans:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchScans();
    }, []);

    return (
        <section className="py-24 bg-background/50 border-t">
            <div className="container">
                <div className="mb-12 text-center">
                    <Badge variant="outline" className="mb-4 border-primary/20 text-primary px-3 py-1 uppercase tracking-wider text-[10px] font-bold">
                        Live Activity
                    </Badge>
                    <h2 className="text-3xl font-bold tracking-tight md:text-5xl lg:text-6xl mb-4 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70">
                        Top Yu-Gi-Oh! Scans
                    </h2>
                    <p className="max-w-2xl mx-auto text-muted-foreground text-lg italic">
                        "Stop guessing. Start scanning. The world's first Yu-Gi-Oh! pricing engine is live."
                    </p>
                </div>

                <div className="w-full">
                    <div className="min-h-[400px]">

                    <div className="min-h-[400px]">
                        {loading ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                {[...Array(4)].map((_, i) => (
                                    <Skeleton key={i} className="h-[320px] w-full rounded-2xl bg-muted/40" />
                                ))}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                {scans.length > 0 ? (
                                    scans.map((scan) => (
                                        <Card key={scan.id} className="group overflow-hidden border-border/40 bg-card/40 backdrop-blur-sm hover:border-primary/30 transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
                                            <CardContent className="p-0">
                                                <div className="relative aspect-[3/4] overflow-hidden bg-muted/20">
                                                    {scan.card_image_url ? (
                                                        <img
                                                            src={scan.card_image_url}
                                                            alt={scan.card_name}
                                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground/30 p-6 text-center">
                                                            <Scan className="h-12 w-12 mb-2 opacity-20" />
                                                            <p className="text-xs uppercase tracking-tighter">Live Scan Captured</p>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="p-4">
                                                    <h3 className="font-bold text-sm truncate mb-1 group-hover:text-primary transition-colors">
                                                        {scan.card_name}
                                                    </h3>
                                                    <p className="text-[11px] text-muted-foreground truncate mb-3">
                                                        {scan.card_set} • {scan.card_number || "Promo"}
                                                    </p>
                                                    <div className="flex items-center justify-between">
                                                        <div className="text-primary font-mono font-bold text-base">
                                                            {scan.estimated_usd ? `$${scan.estimated_usd.toFixed(2)}` : "Price Found"}
                                                        </div>
                                                        <div className="text-[10px] text-muted-foreground bg-muted/50 px-2 py-0.5 rounded uppercase font-medium">
                                                            Verified
                                                        </div>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))
                                ) : (
                                    <div className="col-span-full py-20 text-center">
                                        <p className="text-muted-foreground">No recent scans found for this category.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                    </div>
                </div>

                <div className="mt-16 flex justify-center">
                    <div className="inline-flex items-center gap-6 px-8 py-4 rounded-3xl bg-primary/5 border border-primary/10 backdrop-blur-xl">
                        <div className="flex -space-x-3">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="w-10 h-10 rounded-full border-2 border-background bg-muted overflow-hidden">
                                    <img src={`https://i.pravatar.cc/100?u=${i}`} alt="User" />
                                </div>
                            ))}
                            <div className="w-10 h-10 rounded-full border-2 border-background bg-primary flex items-center justify-center text-[10px] font-bold">
                                +1k
                            </div>
                        </div>
                        <div className="text-sm">
                            <span className="font-bold">Join 12,482+ collectors</span> scanning today.
                        </div>
                        <Button variant="link" className="text-primary gap-1 group">
                            View All Activity <ExternalLink className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default RecentScansTabs;
