import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Layers,
  Menu,
  X,
  ArrowRight,
  Zap,
  Flame,
  Eye,
  Anchor,
  ChevronDown,
  ShoppingBag
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

const gameLinks = [
  {
    to: "/marketplace/pokemon",
    label: "Pokémon",
    icon: Zap,
    color: "text-yellow-500",
    bgColor: "bg-yellow-500/10",
    desc: "Browse PokéVault listings"
  },
  {
    to: "/marketplace/mtg",
    label: "Magic: The Gathering",
    icon: Flame,
    color: "text-orange-500",
    bgColor: "bg-orange-500/10",
    desc: "Discover rare MTG cards"
  },
  {
    to: "/marketplace/yugioh",
    label: "Yu-Gi-Oh!",
    icon: Eye,
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
    desc: "Master the Duel Vault"
  },
  {
    to: "/marketplace/onepiece",
    label: "One Piece",
    icon: Anchor,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    desc: "Find GrandLine treasures"
  },
];

const GameLinkItem = ({ to, label, icon: Icon, desc, color, bgColor, onClick }: {
  to: string;
  label: string;
  icon: React.ElementType;
  desc: string;
  color: string;
  bgColor: string;
  onClick?: () => void
}) => (
  <li>
    <NavigationMenuLink asChild>
      <Link
        to={to}
        onClick={onClick}
        className="flex items-start gap-3 rounded-xl p-3 transition-all hover:bg-accent group active:scale-[0.98]"
      >
        <div className={cn("mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors shadow-sm", bgColor, color)}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <div className="text-sm font-bold leading-none text-foreground group-hover:text-primary transition-colors">{label}</div>
          <p className="mt-1 text-[11px] leading-snug text-muted-foreground">{desc}</p>
        </div>
      </Link>
    </NavigationMenuLink>
  </li>
);

const PublicNavbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-background/60 backdrop-blur-2xl transition-all duration-300">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform duration-300">
            <Layers className="h-5 w-5" />
          </div>
          <span className="text-lg font-black tracking-tighter text-foreground">
            PLAYMORE<span className="text-primary">TCG</span>
          </span>
        </Link>

        {/* Desktop Nav - Focused only on Games Marketplace */}
        <div className="hidden md:flex items-center gap-6">
          <NavigationMenu>
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuTrigger className="bg-transparent text-sm font-bold text-muted-foreground transition-colors hover:text-foreground data-[state=open]:text-foreground h-9 px-4 rounded-full hover:bg-white/5">
                  <ShoppingBag className="h-4 w-4 mr-2 text-primary/70" />
                  Browse Games
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-[400px] gap-2 p-4 md:grid-cols-2 lg:w-[500px] bg-background/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl">
                    <div className="col-span-2 mb-2 px-2">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Select a Marketplace</h4>
                    </div>
                    {gameLinks.map((link) => (
                      <GameLinkItem key={link.to} {...link} />
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>

          {/* Top-level direct links for quick access (Optional, but clean) */}
          <div className="h-4 w-[1px] bg-white/10 mx-2" />

          <div className="flex items-center gap-1">
            <Link to="/auth">
              <Button variant="ghost" size="sm" className="text-sm font-bold text-muted-foreground hover:text-foreground hover:bg-white/5 rounded-full px-5">
                Log In
              </Button>
            </Link>
            <Link to="/auth">
              <Button size="sm" className="gap-2 rounded-full px-6 shadow-xl shadow-primary/20 bg-primary hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 font-black text-xs uppercase tracking-tight">
                Get Started <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Mobile toggle */}
        <button
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 md:hidden active:scale-95 transition-transform"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X className="h-5 w-5 text-foreground" /> : <Menu className="h-5 w-5 text-foreground" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-x-0 top-16 z-50 border-t border-white/5 bg-background/95 backdrop-blur-2xl p-6 md:hidden animate-in fade-in slide-in-from-top-4 duration-300 h-[calc(100vh-64px)] overflow-y-auto">
          <div className="space-y-6">
            <div>
              <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-4 ml-1">Marketplaces</h4>
              <div className="grid grid-cols-1 gap-2">
                {gameLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl p-4 transition-all active:scale-[0.98]",
                      location.pathname === link.to
                        ? "bg-primary/10 border border-primary/20"
                        : "bg-white/5 border border-transparent hover:bg-white/10"
                    )}
                  >
                    <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl shadow-sm", link.bgColor, link.color)}>
                      <link.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-foreground">{link.label}</div>
                      <div className="text-[10px] text-muted-foreground">{link.desc}</div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-white/10 space-y-3">
              <Link to="/auth" className="block" onClick={() => setMobileOpen(false)}>
                <Button variant="outline" className="w-full h-12 rounded-2xl border-white/10 bg-white/5 font-bold" size="lg">
                  Log In
                </Button>
              </Link>
              <Link to="/auth" className="block" onClick={() => setMobileOpen(false)}>
                <Button className="w-full h-12 rounded-2xl shadow-xl shadow-primary/20 bg-primary font-black text-sm uppercase tracking-tight" size="lg">
                  Start Trading <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default PublicNavbar;
