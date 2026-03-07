import { useState, useEffect, useRef } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useGameContext } from "@/hooks/useGameContext";
import { useNotifications } from "@/hooks/useNotifications";
import GameSwitcher from "@/components/GameSwitcher";
import { Button } from "@/components/ui/button";
import { LayoutGrid, ScanLine, Compass, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Capacitor } from "@capacitor/core";

const navItems = [
  { to: "/dashboard", icon: LayoutGrid, label: "Collection" },
  { to: "/dashboard/scanner", icon: ScanLine, label: "Scan" },
  { to: "/dashboard/hub", icon: Compass, label: "Hub" },
];

const AppLayout = () => {
  const { signOut } = useAuth();
  const { game } = useGameContext();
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
      // Show nav if scrolling up or at the very top/bottom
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

  // Show nav when route changes
  useEffect(() => {
    setShowNav(true);
  }, [location.pathname]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  const appName = game === "mtg" ? "🔮 SpellBook" : game === "yugioh" ? "🌀 DuelVault" : game === "onepiece" ? "GrandLine" : "⚡ PokéVault";

  return (
    <div className="flex h-[100dvh] flex-col bg-background overflow-hidden select-none">
      {!isJudgePage && (
        <header className="shrink-0 border-b bg-card/80 backdrop-blur-sm pt-safe z-40">
          <div className="flex h-12 items-center justify-between px-4 sm:px-6">
            <span className="text-base font-black tracking-tight sm:text-lg">{appName}</span>
            <div className="flex items-center gap-1">
              <GameSwitcher />
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 text-muted-foreground hover:text-foreground active:scale-90 transition-transform" 
                onClick={handleSignOut} 
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>
      )}

      <main 
        ref={mainRef}
        className={cn(
          "flex-1 flex flex-col min-h-0 overflow-y-auto relative overscroll-y-contain",
          !isJudgePage && "px-3 py-4 sm:px-6 sm:py-6"
        )}
      >
        <Outlet />
        {/* Spacer to avoid content being hidden by floating nav */}
        <div className="h-24 shrink-0" />
      </main>

      {/* Modern Floating Bottom Nav */}
      <div className={cn(
        "fixed bottom-6 left-0 right-0 flex justify-center px-4 pointer-events-none z-50 transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1)",
        showNav ? "translate-y-0 opacity-100" : "translate-y-24 opacity-0 scale-90"
      )}>
        <nav className="flex h-14 items-center gap-1 rounded-full border border-white/10 bg-card/80 px-2 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-2xl pointer-events-auto ring-1 ring-white/5">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/dashboard"}
              onClick={() => triggerHaptic(ImpactStyle.Light)}
              className={({ isActive }) =>
                cn(
                  "relative flex flex-col items-center justify-center gap-1 rounded-full px-5 py-2 transition-all duration-300",
                  isActive 
                    ? "text-primary scale-110" 
                    : "text-muted-foreground/60 hover:text-foreground active:scale-75"
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={cn("h-5 w-5 transition-all duration-300", isActive && "stroke-[2.5px] scale-110 drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]")} />
                  <span className={cn(
                    "text-[9px] font-black uppercase tracking-widest transition-all duration-300",
                    isActive ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2 absolute"
                  )}>
                    {label}
                  </span>
                  {isActive && (
                    <div className="absolute -bottom-1.5 h-1 w-1 rounded-full bg-primary shadow-[0_0_12px_rgba(59,130,246,1)] animate-in fade-in zoom-in duration-500" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default AppLayout;
