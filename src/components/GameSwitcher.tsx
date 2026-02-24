import { useGameContext, Game } from "@/hooks/useGameContext";
import { cn } from "@/lib/utils";

const games: { id: Game; label: string; icon: string }[] = [
  { id: "mtg", label: "MTG", icon: "🔮" },
  { id: "yugioh", label: "Yu-Gi-Oh!", icon: "🌀" },
  { id: "pokemon", label: "Pokémon", icon: "⚡" },
  { id: "onepiece", label: "One Piece", icon: "🏴‍☠️" },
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
            "flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
            game === g.id
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <span>{g.icon}</span>
          {g.label}
        </button>
      ))}
    </div>
  );
};

export default GameSwitcher;
