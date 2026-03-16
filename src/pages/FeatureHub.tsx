import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    MessageSquare,
    ShoppingBag,
    Layers,
    Archive,
    Gavel,
    Store,
    Sparkles,
    ChevronRight,
    Users,
    GitCompare,
    Palette,
    ShieldCheck,
    HelpCircle,
    Mail,
    User,
    Settings,
    Bell
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAdmin } from "@/hooks/useAdmin";
import { useAuth } from "@/hooks/useAuth";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Capacitor } from "@capacitor/core";

const FeatureHub = () => {
    const navigate = useNavigate();
    const { isAdmin } = useAdmin();
    const { user } = useAuth();

    const triggerHaptic = async (style: ImpactStyle = ImpactStyle.Light) => {
        if (Capacitor.isNativePlatform()) {
            await Haptics.impact({ style });
        }
    };

    const sections = [
        {
            title: "Marketplace & Shop",
            features: [
                {
                    title: "Marketplace",
                    description: "Buy and sell cards with the community",
                    icon: ShoppingBag,
                    to: "/dashboard/marketplace",
                    color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
                },
                {
                    title: "My Shop",
                    description: "Scale your store revenue with automated listing tools",
                    icon: Store,
                    to: "/dashboard/shop",
                    color: "bg-rose-500/10 text-rose-500 border-rose-500/20",
                },
                {
                    title: "Messages",
                    description: "Chat with buyers and sellers",
                    icon: MessageSquare,
                    to: "/dashboard/messages",
                    color: "bg-amber-500/10 text-amber-500 border-amber-500/20",
                },
            ]
        },
        {
            title: "Deck Building",
            features: [
                {
                    title: "Professional Builder",
                    description: "Turn collections into tournament-ready inventory in seconds",
                    icon: Sparkles,
                    to: "/dashboard/decks/auto-builder",
                    color: "bg-blue-500/10 text-blue-500 border-blue-500/20",
                },
                {
                    title: "Manual Builder",
                    description: "Search, scan, or import cards to build by hand",
                    icon: Layers,
                    to: "/dashboard/decks/manual-builder",
                    color: "bg-violet-500/10 text-violet-500 border-violet-500/20",
                },
                {
                    title: "My Decks",
                    description: "View and manage your saved decks",
                    icon: Archive,
                    to: "/dashboard/decks",
                    color: "bg-purple-500/10 text-purple-500 border-purple-500/20",
                },
                {
                    title: "Deck Compare",
                    description: "Compare two decks side-by-side",
                    icon: GitCompare,
                    to: "/dashboard/decks/compare",
                    color: "bg-cyan-500/10 text-cyan-500 border-cyan-500/20",
                },
                {
                    title: "Community Decks",
                    description: "Browse top decks from the community",
                    icon: Users,
                    to: "/dashboard/decks/community",
                    color: "bg-orange-500/10 text-orange-500 border-orange-500/20",
                },
            ]
        },
        {
            title: "Tools & Resources",
            features: [
                {
                    title: "AI Card Grader",
                    description: "Get instant AI condition assessment",
                    icon: ShieldCheck,
                    to: "/dashboard/grading",
                    color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
                },
                {
                    title: "Rules Expert",
                    description: "Get instant rule clarifications",
                    icon: Gavel,
                    to: "/dashboard/judge",
                    color: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20",
                },
                {
                    title: "Custom Playmat",
                    description: "Design your own custom gaming surface",
                    icon: Palette,
                    to: "/custom-playmat",
                    color: "bg-pink-500/10 text-pink-500 border-pink-500/20",
                },
            ]
        },
        {
            title: "Support",
            features: [
                {
                    title: "FAQ",
                    description: "Common questions and help",
                    icon: HelpCircle,
                    to: "/faq",
                    color: "bg-slate-500/10 text-slate-500 border-slate-500/20",
                },
                {
                    title: "Contact",
                    description: "Get in touch with our team",
                    icon: Mail,
                    to: "/contact",
                    color: "bg-slate-500/10 text-slate-500 border-slate-500/20",
                },
            ]
        }
    ];

    if (isAdmin) {
        sections.push({
            title: "Administration",
            features: [
                {
                    title: "Admin Dashboard",
                    description: "Manage system and users",
                    icon: ShieldCheck,
                    to: "/admin",
                    color: "bg-red-500/10 text-red-500 border-red-500/20",
                },
            ]
        });
    }

    const handleFeatureClick = (to: string) => {
        triggerHaptic(ImpactStyle.Light);
        navigate(to);
    };

    return (
        <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
            {/* Profile Hero Section */}
            <div className="relative px-1 pt-2">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="h-16 w-16 rounded-[2rem] bg-primary/10 flex items-center justify-center border border-primary/5 shadow-inner">
                            <User className="h-8 w-8 text-primary" />
                        </div>
                        <div className="flex flex-col">
                            <h1 className="text-2xl font-black tracking-tighter italic leading-none">
                                {user?.email?.split('@')[0] || "Collector"}
                            </h1>
                            <div className="flex items-center gap-1.5 mt-1.5">
                                <Badge variant="secondary" className="text-[8px] font-black uppercase tracking-widest px-2 py-0.5 border-none bg-emerald-500/10 text-emerald-500">
                                    Pro Collector
                                </Badge>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-2xl bg-muted/30 border border-white/5 active:scale-90 transition-transform">
                            <Bell className="h-5 w-5 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-2xl bg-muted/30 border border-white/5 active:scale-90 transition-transform">
                            <Settings className="h-5 w-5 text-muted-foreground" />
                        </Button>
                    </div>
                </div>
            </div>

            <div className="space-y-10">
                {sections.map((section) => (
                    <div key={section.title} className="space-y-4">
                        <div className="flex items-center gap-3 px-1">
                            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/40 whitespace-nowrap">
                                {section.title}
                            </h2>
                            <div className="h-px flex-1 bg-white/5" />
                        </div>
                        <div className="grid grid-cols-1 gap-3">
                            {section.features.map((feature) => (
                                <Card
                                    key={feature.title}
                                    className={cn(
                                        "group relative overflow-hidden transition-all duration-500 hover:scale-[1.01] active:scale-[0.98] cursor-pointer border-white/5 bg-card/40 backdrop-blur-sm shadow-sm",
                                        "hover:bg-accent/5 hover:border-white/10 rounded-[2rem]"
                                    )}
                                    onClick={() => handleFeatureClick(feature.to)}
                                >
                                    <div className="p-5 flex items-center gap-5">
                                        <div className={cn("p-3 rounded-2xl border shrink-0 transition-all duration-500 group-hover:scale-110 shadow-lg", feature.color)}>
                                            <feature.icon className="h-6 w-6" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-black text-sm leading-tight tracking-tight uppercase">{feature.title}</h3>
                                            <p className="text-[11px] text-muted-foreground font-medium line-clamp-1 mt-1 italic">{feature.description}</p>
                                        </div>
                                        <div className="h-8 w-8 rounded-full bg-muted/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 translate-x-2 group-hover:translate-x-0">
                                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                        </div>
                                    </div>
                                    {/* Animated Background Glow */}
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:animate-shimmer pointer-events-none" />
                                </Card>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Hub Footer */}
            <div className="flex flex-col items-center py-8 gap-4 opacity-30 px-1">
                <div className="flex items-center gap-4 w-full">
                    <div className="h-px flex-1 bg-white/5" />
                    <Sparkles className="h-4 w-4 text-primary" />
                    <div className="h-px flex-1 bg-white/5" />
                </div>
                <p className="text-[9px] font-black uppercase tracking-[0.5em] text-muted-foreground">End of Hub</p>
            </div>
        </div>
    );
};

export default FeatureHub;
