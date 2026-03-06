import { Link } from "react-router-dom";
import { Sparkles, MousePointerClick } from "lucide-react";
import { Button } from "@/components/ui/button";

const CustomPlaymatBanner = () => {
    return (
        <section className="group relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-background via-primary/5 to-blue-500/10 p-6 sm:p-8 shadow-lg transition-all duration-300 hover:shadow-primary/5 hover:border-primary/40">
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-transform duration-500 group-hover:translate-x-1">
                <div className="space-y-3 max-w-2xl">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest border border-primary/20 shadow-sm animate-pulse">
                        <Sparkles className="h-3 w-3" />
                        Premium Craftsmanship
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-black tracking-tighter leading-none">
                        Bring Your Art <br className="hidden sm:block" />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-purple-500 to-blue-500">
                            To the Battlefield
                        </span>
                    </h2>
                    <div className="space-y-4 pt-1">
                        <p className="text-sm sm:text-base text-muted-foreground font-medium max-w-lg leading-relaxed">
                            Upgrade your setup with tournament-grade fabric and vibrant 8-color dye-sublimation. Thicker cloth, smoother glides, and artwork that truly pops.
                        </p>
                        <div className="flex items-center gap-4 text-xs font-bold tracking-tight text-foreground/80">
                            <div className="flex items-center gap-1.5 bg-background/50 rounded-lg px-2.5 py-1.5 border border-border/50">
                                <Sparkles className="h-3 w-3 text-primary" />
                                8-Color Sublimation
                            </div>
                            <div className="flex items-center gap-1.5 bg-background/50 rounded-lg px-2.5 py-1.5 border border-border/50">
                                <MousePointerClick className="h-3 w-3 text-primary" />
                                Custom Dimensions
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex-shrink-0 w-full md:w-auto mt-4 md:mt-0">
                    <Button
                        asChild
                        size="lg"
                        className="w-full md:w-auto h-14 px-8 rounded-2xl font-black uppercase tracking-widest text-xs shadow-2xl shadow-primary/30 group-hover:scale-105 transition-all bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90"
                    >
                        <Link to="/custom-playmat" className="flex items-center gap-3">
                            Forge Your Playmat
                            <MousePointerClick className="h-5 w-5" />
                        </Link>
                    </Button>
                </div>
            </div>

            {/* Decorative background elements */}
            <div className="absolute top-0 right-0 -mt-16 -mr-16 w-64 h-64 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-colors duration-500" />
            <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl group-hover:bg-blue-500/20 transition-colors duration-500 opacity-60" />
        </section>
    );
};

export default CustomPlaymatBanner;
