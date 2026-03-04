import { Link } from "react-router-dom";
import { Search, ArrowRight, Shield, Zap, Clock, Play } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface FusedHeroSectionProps {
    search: string;
    onSearchChange: (value: string) => void;
    totalListings: number;
}

const trustPoints = [
    { icon: Shield, text: "Institutional Replacement" },
    { icon: Zap, text: "AI Market Ownership" },
    { icon: Clock, text: "Zero-Latency Listing" },
];

const FusedHeroSection = ({ search, onSearchChange, totalListings }: FusedHeroSectionProps) => {
    return (
        <section className="relative overflow-hidden rounded-3xl border border-primary/10 bg-gradient-to-br from-background via-background/95 to-primary/5 px-4 py-16 sm:px-6 md:py-24 lg:py-32 mb-12 shadow-2xl shadow-primary/5">
            {/* Layered ambient glow */}
            <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-primary/3 to-transparent pointer-events-none" />
            <div className="absolute -top-48 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-primary/6 blur-[120px] pointer-events-none" />
            <div className="absolute bottom-0 right-1/4 h-48 w-[300px] rounded-full bg-primary/4 blur-[80px] pointer-events-none" />

            <div className="relative z-10 mx-auto max-w-5xl text-center">
                {/* Pill badge */}
                <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-red-500/10 px-4 py-2 shadow-sm animate-pulse">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                    </span>
                    <span className="text-xs font-black text-red-500 uppercase tracking-widest">
                        Critical Market Surge Active — Don't Get Listed Out
                    </span>
                </div>

                {/* Headline — aggressive fusion */}
                <h1 className="mx-auto max-w-4xl text-4xl font-black tracking-tight sm:text-6xl md:text-7xl lg:text-[5.5rem] lg:leading-[0.9]">
                    Your Shop is Going Extinct.
                    <br />
                    <span className="bg-gradient-to-r from-red-600 via-primary to-primary/80 bg-clip-text text-transparent italic underline decoration-red-500/30">
                        AI is the New Market Owner.
                    </span>
                </h1>

                {/* Value prop — specific, concrete */}
                <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg md:text-xl font-medium">
                    Manual sellers are not just slow—they are being <span className="text-red-600 font-black uppercase">Replaced</span>. The <span className="font-bold text-foreground underline decoration-primary/30">PlayMoreTCG AI Ecosystem</span> has already displaced 1,000+ shops. Secure survival or accept displacement.
                </p>

                {/* Primary Buyer Action: The Search Bar embedded right in the hero */}
                <div className="mt-10 mx-auto max-w-2xl p-2 rounded-2xl bg-card/60 backdrop-blur-xl border border-border/50 shadow-xl flex flex-col gap-4">
                    <div className="flex items-center px-4 pt-2">
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                            Search {totalListings.toLocaleString()}+ Live Listings
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <Input
                                placeholder="Search by card name, set, or ID..."
                                value={search}
                                onChange={(e) => onSearchChange(e.target.value)}
                                className="pl-12 h-14 bg-background border-border/60 text-lg rounded-xl focus-visible:ring-primary shadow-inner"
                            />
                        </div>
                        <Button className="h-14 px-8 font-black text-lg shrink-0 rounded-xl shadow-lg bg-primary hover:bg-primary/90 transition-all">
                            Buy Now
                        </Button>
                    </div>
                </div>

                {/* Primary Seller CTA */}
                <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
                    <Link to="/auth">
                        <Button
                            size="lg"
                            className="h-14 gap-2 rounded-full px-8 text-base sm:text-lg font-black shadow-2xl shadow-red-600/30 transition-all hover:scale-[1.05] hover:shadow-red-600/50 bg-red-600 hover:bg-red-700"
                        >
                            Claim Your AI Ownership — Open Your Shop
                            <ArrowRight className="h-5 w-5" />
                        </Button>
                    </Link>
                    <Link to="/features">
                        <Button
                            variant="outline"
                            size="lg"
                            className="h-14 gap-2 rounded-full border-border/60 px-8 text-base bg-background/50 backdrop-blur-sm hover:bg-background"
                        >
                            <Play className="h-4 w-4" /> See How It Works
                        </Button>
                    </Link>
                </div>

                {/* Trust row */}
                <div className="mx-auto mt-12 flex items-center justify-center gap-6 sm:gap-8 flex-wrap">
                    {trustPoints.map((tp) => (
                        <div key={tp.text} className="flex items-center gap-2 bg-background/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-border/40">
                            <tp.icon className="h-4 w-4 text-primary" />
                            <span className="text-xs font-semibold text-foreground/80">{tp.text}</span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default FusedHeroSection;
