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
import { useCart } from "@/hooks/useCart";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import GameMegaMenu from "./navigation/GameMegaMenu";

const gamesConfig = [
  {
    id: "pokemon",
    to: "/marketplace/pokemon",
    label: "Pokémon",
    icon: Zap,
    color: "text-yellow-500",
    bgColor: "bg-yellow-500/10",
  },
  {
    id: "mtg",
    to: "/marketplace/mtg",
    label: "Magic",
    icon: Flame,
    color: "text-orange-500",
    bgColor: "bg-orange-500/10",
  },
  {
    id: "yugioh",
    to: "/marketplace/yugioh",
    label: "Yu-Gi-Oh!",
    icon: Eye,
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
  },
  {
    id: "onepiece",
    to: "/marketplace/onepiece",
    label: "One Piece",
    icon: Anchor,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
  },
];

const PublicNavbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { count } = useCart();
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-background/40 backdrop-blur-3xl transition-all duration-300">
      <div className="container flex h-16 items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-2xl shadow-primary/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
            <Layers className="h-5 w-5" />
          </div>
          <span className="text-xl font-black tracking-tighter text-foreground">
            PLAYMORE<span className="text-primary">TCG</span>
          </span>
        </Link>

        {/* Desktop Nav - Individual Mega Menus per Game */}
        <div className="hidden lg:flex items-center gap-1">
          <NavigationMenu>
            <NavigationMenuList className="gap-1">
              {gamesConfig.map((game) => (
                <NavigationMenuItem key={game.id}>
                  <NavigationMenuTrigger className={cn(
                    "bg-transparent text-xs font-black uppercase tracking-widest transition-all hover:bg-white/5 data-[state=open]:bg-white/10 rounded-full px-5 h-9",
                    location.pathname === game.to ? "text-primary" : "text-muted-foreground hover:text-foreground"
                  )}>
                    <game.icon className={cn("h-3.5 w-3.5 mr-2", game.color)} />
                    {game.label}
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <GameMegaMenu
                      game={game.id}
                      label={game.label}
                      color={game.color}
                      bgColor={game.bgColor}
                    />
                  </NavigationMenuContent>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>

          <Link to="/custom-playmat">
            <Button variant="ghost" size="sm" className={cn(
              "text-xs font-black uppercase tracking-widest transition-all hover:bg-white/5 rounded-full px-5 h-9",
              location.pathname === "/custom-playmat" ? "text-primary" : "text-muted-foreground hover:text-foreground"
            )}>
              Custom Playmats
            </Button>
          </Link>

          <Link to="/docs/sports-card-pricing">
            <Button variant="ghost" size="sm" className={cn(
              "text-xs font-black uppercase tracking-widest transition-all hover:bg-white/5 rounded-full px-5 h-9",
              location.pathname === "/docs/sports-card-pricing" ? "text-primary" : "text-muted-foreground hover:text-foreground"
            )}>
              Pricing API
            </Button>
          </Link>

          <div className="h-5 w-[1px] bg-white/10 mx-4" />

          <Link to="/cart" className="relative mr-2">
            <Button variant="ghost" size="icon" className="rounded-full hover:bg-white/5 transition-all active:scale-90">
              <ShoppingBag className="h-5 w-5 text-muted-foreground" />
              {count > 0 && (
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary text-[8px] font-black text-primary-foreground flex items-center justify-center ring-2 ring-background">
                  {count}
                </span>
              )}
            </Button>
          </Link>

          <div className="flex items-center gap-2">
            <Link to="/auth">
              <Button variant="ghost" size="sm" className="text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-foreground hover:bg-white/5 rounded-full px-6 transition-all active:scale-95">
                Log In
              </Button>
            </Link>
            <Link to="/auth">
              <Button size="sm" className="h-9 gap-2 rounded-full px-6 shadow-2xl shadow-primary/20 bg-primary hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 font-black text-[10px] uppercase tracking-widest ring-1 ring-white/10">
                Get Started <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Mobile toggle */}
        <button
          className="flex h-10 w-10 lg:hidden items-center justify-center rounded-xl border border-white/10 bg-white/5 active:scale-90 transition-transform"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X className="h-5 w-5 text-foreground" /> : <Menu className="h-5 w-5 text-foreground" />}
        </button>
      </div>

      {/* Mobile drawer - Premium Layout */}
      {mobileOpen && (
        <div className="fixed inset-x-0 top-16 z-50 border-t border-white/5 bg-background/95 backdrop-blur-3xl lg:hidden animate-in fade-in slide-in-from-top-4 duration-500 h-[calc(100vh-64px)] overflow-y-auto">
          <div className="flex flex-col h-full p-6">
            <div className="flex-1 space-y-8">
              <div>
                <div className="flex items-center gap-2 mb-6 ml-1">
                  <ShoppingBag className="h-4 w-4 text-primary" />
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">Live Marketplaces</h4>
                </div>
                <div className="grid grid-cols-1 gap-2.5">
                  {gamesConfig.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center justify-between rounded-2xl p-4 transition-all shadow-sm active:scale-[0.97]",
                        location.pathname === link.to
                          ? "bg-primary/10 ring-1 ring-primary/30 shadow-primary/5"
                          : "bg-white/5 ring-1 ring-white/5 hover:bg-white/10"
                      )}
                    >
                      <div className="flex items-center gap-4">
                        <div className={cn("flex h-12 w-12 items-center justify-center rounded-2xl shadow-inner ring-1 ring-black/5", link.bgColor, link.color)}>
                          <link.icon className="h-6 w-6" />
                        </div>
                        <div>
                          <div className="text-sm font-black text-foreground">{link.label}</div>
                          <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest opacity-60">Verified Exchange</div>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground/30" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-white/5 space-y-3 mt-auto">
              <Link to="/auth" className="block" onClick={() => setMobileOpen(false)}>
                <Button variant="outline" className="w-full h-14 rounded-2xl border-white/10 bg-white/5 font-black uppercase tracking-widest text-[10px]" size="lg">
                  Sign into Account
                </Button>
              </Link>
              <Link to="/auth" className="block" onClick={() => setMobileOpen(false)}>
                <Button className="w-full h-14 rounded-2xl shadow-2xl shadow-primary/30 bg-primary font-black text-xs uppercase tracking-widest ring-1 ring-white/10" size="lg">
                  Start Trading Now <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
              <p className="text-center text-[9px] font-black text-muted-foreground/40 pt-2 uppercase tracking-tight">Join 20k+ collectors securing their assets</p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default PublicNavbar;
