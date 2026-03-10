import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, Zap, Shield, ArrowRight, Camera } from "lucide-react";
import { Link } from "react-router-dom";

const SportsPricingSection = () => {
    return (
        <section className="py-24 relative overflow-hidden bg-zinc-950">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/10 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2" />

            <div className="container px-4 md:px-6 relative z-10">
                <div className="flex flex-col items-center text-center space-y-4 mb-16">
                    <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest">
                        New: Sports Card Pricing
                    </Badge>
                    <h2 className="text-3xl md:text-5xl font-black tracking-tight text-white max-w-3xl">
                        Free AI Estimates for Every <span className="text-primary">Sports Card</span> in Your Collection
                    </h2>
                    <p className="text-zinc-400 max-w-2xl text-lg">
                        Stop guessing values. Scan your Baseball, Basketball, and Football cards to get instant, AI-powered price estimates for free.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                    <div className="group p-8 rounded-3xl bg-zinc-900/50 border border-white/5 hover:border-primary/30 transition-all duration-300">
                        <div className="h-12 w-12 rounded-2xl bg-primary/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <Camera className="h-6 w-6 text-primary" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-3">Instant Scan</h3>
                        <p className="text-zinc-400 text-sm leading-relaxed">
                            Our advanced computer vision identifies players, sets, and variants in milliseconds.
                        </p>
                    </div>

                    <div className="group p-8 rounded-3xl bg-zinc-900/50 border border-white/5 hover:border-primary/30 transition-all duration-300">
                        <div className="h-12 w-12 rounded-2xl bg-blue-500/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <Zap className="h-6 w-6 text-blue-400" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-3">AI Deep Analysis</h3>
                        <p className="text-zinc-400 text-sm leading-relaxed">
                            Get estimated values based on real-time market trends, grading potential, and card rarity.
                        </p>
                    </div>

                    <div className="group p-8 rounded-3xl bg-zinc-900/50 border border-white/5 hover:border-primary/30 transition-all duration-300">
                        <div className="h-12 w-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <Shield className="h-6 w-6 text-emerald-400" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-3">100% Free</h3>
                        <p className="text-zinc-400 text-sm leading-relaxed">
                            No subscription required. We believe pricing data should be open and accessible to all collectors.
                        </p>
                    </div>
                </div>

                <div className="flex flex-col items-center gap-6">
                    <Link to="/auth">
                        <button className="h-16 px-10 rounded-2xl bg-primary text-primary-foreground font-black uppercase tracking-widest text-sm shadow-2xl shadow-primary/40 hover:scale-105 active:scale-95 transition-all flex items-center gap-3">
                            Start Scanning Now <ArrowRight className="h-5 w-5" />
                        </button>
                    </Link>
                    <Link to="/docs/sports-card-pricing" className="text-zinc-500 hover:text-white text-xs font-bold uppercase tracking-widest flex items-center gap-2 transition-colors">
                        Explore the public pricing API <Search className="h-3 w-3" />
                    </Link>
                </div>
            </div>
        </section>
    );
};

export default SportsPricingSection;
