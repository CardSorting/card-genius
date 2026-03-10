import { useGameContext, Game } from "@/hooks/useGameContext";
import { cn } from "@/lib/utils";

const games: { id: Game; label: string; shortLabel: string; icon: string }[] = [
  { id: "mtg", label: "MTG", shortLabel: "MTG", icon: "🔮" },
  { id: "yugioh", label: "Yu-Gi-Oh!", shortLabel: "YGO", icon: "🌀" },
  { id: "pokemon", label: "Pokémon", shortLabel: "PKM", icon: "⚡" },
  { id: "onepiece", label: "One Piece", shortLabel: "OP", icon: "🏴‍☠️" },
  { id: "sports", label: "Sports", shortLabel: "SPT", icon: "🏆" },
];

const GameSwitcher = () => {
  const { game, setGame } = useGameContext();

  return (
    <div className="flex rounded-lg border bg-muted p-0.5">
      {games.map((g) => (
        <button
          key={g.id}
          onClick={() => setGame(g.id)}
          className={cn(
            "flex items-center gap-1 rounded-md px-2 sm:px-2.5 py-1 text-[10px] sm:text-xs font-medium transition-colors",
            game === g.id
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <span className="text-xs">{g.icon}</span>
          <span className="sm:hidden">{g.shortLabel}</span>
          <span className="hidden sm:inline">{g.label}</span>
        </button>
      ))}
    </div>
  );
};

export default GameSwitcher;
