import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useGameContext } from "@/hooks/useGameContext";
import { useNotifications } from "@/hooks/useNotifications";
import GameSwitcher from "@/components/GameSwitcher";
import { Button } from "@/components/ui/button";
import { LayoutGrid, ScanLine, Compass, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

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
  useNotifications();

  const isJudgePage = location.pathname === "/dashboard/judge";

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  const appName = game === "mtg" ? "🔮 SpellBook" : game === "yugioh" ? "🌀 DuelVault" : game === "onepiece" ? "GrandLine" : "⚡ PokéVault";

  return (
    <div className="flex h-[100dvh] flex-col bg-background overflow-hidden">
      {!isJudgePage && (
        <header className="shrink-0 border-b bg-card/80 backdrop-blur-sm pt-safe">
          <div className="flex h-12 items-center justify-between px-4 sm:px-6">
            <span className="text-base font-black tracking-tight sm:text-lg">{appName}</span>
            <div className="flex items-center gap-1">
              <GameSwitcher />
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={handleSignOut} title="Sign out">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>
      )}

      <main className={cn(
        "flex-1 flex flex-col min-h-0 overflow-y-auto relative pb-24",
        !isJudgePage && "px-3 py-4 sm:px-6 sm:py-6"
      )}>
        <Outlet />
      </main>

      {/* Modern Floating Bottom Nav */}
      <div className="fixed bottom-6 left-0 right-0 flex justify-center px-4 pointer-events-none z-50">
        <nav className="flex h-14 items-center gap-1 rounded-full border border-white/10 bg-card/80 px-2 shadow-2xl backdrop-blur-xl pointer-events-auto">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/dashboard"}
              className={({ isActive }) =>
                cn(
                  "relative flex flex-col items-center justify-center gap-1 rounded-full px-5 py-2 transition-all duration-300",
                  isActive 
                    ? "text-primary scale-110" 
                    : "text-muted-foreground/60 hover:text-foreground active:scale-95"
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={cn("h-5 w-5 transition-transform", isActive && "stroke-[2.5px]")} />
                  <span className={cn(
                    "text-[9px] font-black uppercase tracking-widest transition-opacity duration-300",
                    isActive ? "opacity-100" : "opacity-0 absolute -bottom-4"
                  )}>
                    {label}
                  </span>
                  {isActive && (
                    <div className="absolute -bottom-1 h-1 w-1 rounded-full bg-primary shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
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
