import { Card } from "@/components/ui/card";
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
    Mail
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAdmin } from "@/hooks/useAdmin";

const FeatureHub = () => {
    const navigate = useNavigate();
    const { isAdmin } = useAdmin();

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
                    description: "Manage your inventory and sales",
                    icon: Store,
                    to: "/dashboard/shop",
                    color: "bg-rose-500/10 text-rose-500 border-rose-500/20",
                },
                {
                    title: "Messages",
                    description: "Chat with buyers, sellers, and friends",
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
                    title: "Deck Builder",
                    description: "Create and optimize your perfect deck",
                    icon: Layers,
                    to: "/dashboard/deck-builder",
                    color: "bg-blue-500/10 text-blue-500 border-blue-500/20",
                },
                {
                    title: "Saved Decks",
                    description: "Manage your collection of custom builds",
                    icon: Archive,
                    to: "/dashboard/decks",
                    color: "bg-purple-500/10 text-purple-500 border-purple-500/20",
                },
                {
                    title: "Deck Compare",
                    description: "Compare two decks side-by-side",
                    icon: GitCompare,
                    to: "/dashboard/compare",
                    color: "bg-cyan-500/10 text-cyan-500 border-cyan-500/20",
                },
                {
                    title: "Community Decks",
                    description: "Browse top decks from the community",
                    icon: Users,
                    to: "/dashboard/community",
                    color: "bg-orange-500/10 text-orange-500 border-orange-500/20",
                },
            ]
        },
        {
            title: "Tools & Resources",
            features: [
                {
                    title: "AI Judge",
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

    return (
        <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            <div className="flex flex-col gap-1.5 px-1">
                <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
                    Feature Hub <Sparkles className="h-5 w-5 text-primary" />
                </h1>
                <p className="text-sm text-muted-foreground font-medium">
                    Access all your tools and community features in one place.
                </p>
            </div>

            <div className="space-y-8">
                {sections.map((section) => (
                    <div key={section.title} className="space-y-3">
                        <h2 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 px-1">
                            {section.title}
                        </h2>
                        <div className="grid grid-cols-1 gap-3">
                            {section.features.map((feature) => (
                                <Card
                                    key={feature.title}
                                    className={cn(
                                        "group relative overflow-hidden transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer border-white/5 bg-card/50 backdrop-blur-sm",
                                        "hover:bg-accent/5"
                                    )}
                                    onClick={() => navigate(feature.to)}
                                >
                                    <div className="p-4 flex items-center gap-4">
                                        <div className={cn("p-2 rounded-xl border shrink-0 transition-transform group-hover:scale-110", feature.color)}>
                                            <feature.icon className="h-5 w-5" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-bold text-sm leading-tight">{feature.title}</h3>
                                            <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">{feature.description}</p>
                                        </div>
                                        <ChevronRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-muted-foreground transition-colors" />
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default FeatureHub;
