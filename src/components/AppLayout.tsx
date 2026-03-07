import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useGameContext } from "@/hooks/useGameContext";
import { useNotifications } from "@/hooks/useNotifications";
import GameSwitcher from "@/components/GameSwitcher";
import { Button } from "@/components/ui/button";
import { LayoutGrid, ScanLine, Layers, Archive, ShoppingBag, Gavel, MessageSquare, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/dashboard", icon: LayoutGrid, label: "Collection" },
  { to: "/dashboard/scanner", icon: ScanLine, label: "Scan" },
  { to: "/dashboard/deck-builder", icon: Layers, label: "Build" },
  { to: "/dashboard/decks", icon: Archive, label: "Decks" },
  { to: "/dashboard/messages", icon: MessageSquare, label: "Messages" },
  { to: "/marketplace", icon: ShoppingBag, label: "Market" },
  { to: "/dashboard/judge", icon: Gavel, label: "Judge" },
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

  const appName = game === "mtg" ? "🔮 SpellBook" : game === "yugioh" ? "🌀 DuelVault" : game === "onepiece" ? "🏴‍☠️ GrandLine" : "⚡ PokéVault";
  const showDeckBuilder = true;

  return (
    <div className="flex h-[100dvh] flex-col bg-background">
      {!isJudgePage && (
        <header className="shrink-0 border-b bg-card/80 backdrop-blur-sm pt-safe">
          <div className="flex h-12 items-center justify-between px-3 sm:px-6">
            <span className="text-base font-bold tracking-tight sm:text-lg">{appName}</span>
            <div className="flex items-center gap-1.5">
              <GameSwitcher />
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleSignOut} title="Sign out">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>
      )}

      <main className={cn(
        "flex-1 flex flex-col min-h-0 overflow-y-auto",
        !isJudgePage && "px-3 py-4 sm:px-6 sm:py-6"
      )}>
        <Outlet />
      </main>

      <nav className="shrink-0 border-t bg-card/90 backdrop-blur-md pb-safe">
        <div className="flex h-14 items-center justify-around px-2">
          {navItems.filter(({ to }) => showDeckBuilder || (to !== "/dashboard/deck-builder" && to !== "/dashboard/decks" && to !== "/dashboard/compare")).map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/dashboard"}
              className={({ isActive }) =>
                cn(
                  "flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 min-w-[48px] text-[11px] font-medium transition-all",
                  isActive ? "text-primary bg-primary/10" : "text-muted-foreground active:text-foreground active:bg-muted/50"
                )
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
};

export default AppLayout;
