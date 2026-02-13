import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useGameContext } from "@/hooks/useGameContext";
import GameSwitcher from "@/components/GameSwitcher";
import { Button } from "@/components/ui/button";
import { LayoutGrid, ScanLine, Layers, Archive, Trophy, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/dashboard", icon: LayoutGrid, label: "Collection" },
  { to: "/dashboard/scanner", icon: ScanLine, label: "Scan" },
  { to: "/dashboard/deck-builder", icon: Layers, label: "Build" },
  { to: "/dashboard/decks", icon: Archive, label: "Decks" },
  { to: "/dashboard/community", icon: Trophy, label: "Community" },
];

const AppLayout = () => {
  const { signOut } = useAuth();
  const { game } = useGameContext();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  const appName = game === "pokemon" ? "⚡ PokéDex" : game === "mtg" ? "🔮 SpellBook" : "🌀 DuelVault";

  return (
    <div className="flex min-h-[100dvh] flex-col bg-background">
      <header className="sticky top-0 z-40 border-b bg-card/80 backdrop-blur-sm">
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

      <main className="flex-1 px-3 py-4 sm:px-6 sm:py-6">
        <Outlet />
      </main>

      <nav className="sticky bottom-0 z-40 border-t bg-card/80 backdrop-blur-sm safe-area-bottom">
        <div className="flex h-14 items-center justify-around px-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/dashboard"}
              className={({ isActive }) =>
                cn(
                  "flex flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-[11px] font-medium transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground active:text-foreground"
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
