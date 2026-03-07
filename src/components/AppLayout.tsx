import { useState, useEffect, useRef } from "react";
import { Outlet, NavLink, useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useGameContext } from "@/hooks/useGameContext";
import { useNotifications } from "@/hooks/useNotifications";
import { useCart } from "@/hooks/useCart";
import GameSwitcher from "@/components/GameSwitcher";
import { Button } from "@/components/ui/button";
import { LayoutGrid, ScanLine, Compass, LogOut, ShoppingCart, Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Capacitor } from "@capacitor/core";

const navItems = [
  { to: "/dashboard", icon: LayoutGrid, label: "Vault" },
  { to: "/dashboard/scanner", icon: ScanLine, label: "Scan" },
  { to: "/dashboard/hub", icon: Compass, label: "Hub" },
];

const AppLayout = () => {
  const { signOut } = useAuth();
  const { game } = useGameContext();
  const { count: cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [showNav, setShowNav] = useState(true);
  const lastScrollY = useRef(0);
  const mainRef = useRef<HTMLDivElement>(null);
  useNotifications();

  const isJudgePage = location.pathname === "/dashboard/judge";

  const triggerHaptic = async (style: ImpactStyle = ImpactStyle.Light) => {
    if (Capacitor.isNativePlatform()) {
      await Haptics.impact({ style });
    }
  };

  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;

    const handleScroll = () => {
      const currentScrollY = main.scrollTop;
      if (currentScrollY < lastScrollY.current || currentScrollY <= 0) {
        setShowNav(true);
      } else if (currentScrollY > 50 && currentScrollY > lastScrollY.current) {
        setShowNav(false);
      }
      lastScrollY.current = currentScrollY;
    };

    main.addEventListener("scroll", handleScroll, { passive: true });
    return () => main.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setShowNav(true);
  }, [location.pathname]);

  const handleSignOut = async () => {
    triggerHaptic(ImpactStyle.Medium);
    await signOut();
    navigate("/auth");
  };

  const appName = game === "mtg" ? "SpellBook" : game === "yugioh" ? "DuelVault" : game === "onepiece" ? "GrandLine" : "PokéVault";

  return (
    <div className="flex h-[100dvh] flex-col bg-background overflow-hidden select-none">
      {!isJudgePage && (
        <header className="shrink-0 bg-background/80 backdrop-blur-xl pt-safe z-40 border-b border-white/5">
          <div className="flex h-14 items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="text-xl font-black tracking-tighter bg-gradient-to-br from-foreground to-foreground/50 bg-clip-text text-transparent">
                {appName}
              </span>
            </div>
            
            <div className="flex items-center gap-1">
              <GameSwitcher />
              
              <Link to="/cart" onClick={() => triggerHaptic(ImpactStyle.Light)}>
                <Button variant="ghost" size="icon" className="h-9 w-9 rounded-2xl bg-muted/20 relative active:scale-90 transition-transform">
                  <ShoppingCart className="h-4 w-4" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-primary text-[9px] font-black text-primary-foreground flex items-center justify-center border-2 border-background shadow-lg">
                      {cartCount}
                    </span>
                  )}
                </Button>
              </Link>

              <Button 
                variant="ghost" 
                size="icon" 
                className="h-9 w-9 rounded-2xl bg-muted/20 active:scale-90 transition-transform" 
                onClick={handleSignOut}
              >
                <LogOut className="h-4 w-4 text-muted-foreground" />
              </Button>
            </div>
          </div>
        </header>
      )}

      <main 
        ref={mainRef}
        className={cn(
          "flex-1 flex flex-col min-h-0 relative overscroll-y-contain pb-safe",
          isJudgePage ? "overflow-hidden" : "overflow-y-auto px-3 py-4 sm:px-6 sm:py-6"
        )}
      >
        <Outlet />
        {!isJudgePage && <div className="h-28 shrink-0" />}
      </main>

      {/* Modern Floating Bottom Nav */}
      {!isJudgePage && (
        <div className={cn(
          "fixed bottom-8 left-0 right-0 flex justify-center px-6 pointer-events-none z-50 transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1)",
          showNav ? "translate-y-0 opacity-100" : "translate-y-24 opacity-0 scale-90"
        )}>
          <nav className="flex h-16 items-center gap-1 rounded-[2.5rem] border border-white/10 bg-black/80 px-2 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.7)] backdrop-blur-2xl pointer-events-auto ring-1 ring-white/5 overflow-hidden">
            {navItems.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/dashboard"}
                onClick={() => triggerHaptic(ImpactStyle.Light)}
                className={({ isActive }) =>
                  cn(
                    "relative flex flex-col items-center justify-center gap-1 rounded-full px-6 py-2 transition-all duration-500",
                    isActive 
                      ? "text-primary scale-105" 
                      : "text-muted-foreground/40 hover:text-foreground/60 active:scale-75"
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <div className="absolute inset-0 bg-primary/10 blur-xl rounded-full animate-pulse" />
                    )}
                    <Icon className={cn("h-5 w-5 transition-all duration-500 relative z-10", isActive && "stroke-[2.5px] scale-110 drop-shadow-[0_0_10px_rgba(59,130,246,0.8)]")} />
                    <span className={cn(
                      "text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-500 relative z-10",
                      isActive ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2 absolute"
                    )}>
                      {label}
                    </span>
                    {isActive && (
                      <div className="absolute -bottom-1 h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_15px_rgba(59,130,246,1)] animate-in fade-in zoom-in duration-700" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
};

export default AppLayout;
