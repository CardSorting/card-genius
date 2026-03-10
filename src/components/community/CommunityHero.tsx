import { Badge } from "@/components/ui/badge";
import { Trophy, Zap, ThumbsUp, Users } from "lucide-react";
import { Game } from "@/hooks/useGameContext";

export const GAME_CONFIG: Record<Game, { label: string; emoji: string; bg: string; border: string; text: string; glow: string; accent: string }> = {
  mtg: {
    label: "Magic",
    emoji: "🔮",
    bg: "bg-[hsl(280_65%_55%/0.1)]",
    border: "border-[hsl(280_65%_55%/0.3)]",
    text: "text-[hsl(280_65%_55%)]",
    glow: "shadow-[0_0_20px_hsl(280_65%_55%/0.08)]",
    accent: "hsl(280 65% 55%)",
  },
  yugioh: {
    label: "Yu-Gi-Oh!",
    emoji: "🌀",
    bg: "bg-[hsl(210_80%_55%/0.1)]",
    border: "border-[hsl(210_80%_55%/0.3)]",
    text: "text-[hsl(210_80%_55%)]",
    glow: "shadow-[0_0_20px_hsl(210_80%_55%/0.08)]",
    accent: "hsl(210 80% 55%)",
  },
  pokemon: {
    label: "Pokémon",
    emoji: "⚡",
    bg: "bg-[hsl(45_90%_50%/0.1)]",
    border: "border-[hsl(45_90%_50%/0.3)]",
    text: "text-[hsl(45_90%_50%)]",
    glow: "shadow-[0_0_20px_hsl(45_90%_50%/0.08)]",
    accent: "hsl(45 90% 50%)",
  },
  onepiece: {
    label: "One Piece",
    emoji: "🏴‍☠️",
    bg: "bg-[hsl(0_75%_50%/0.1)]",
    border: "border-[hsl(0_75%_50%/0.3)]",
    text: "text-[hsl(0_75%_50%)]",
    glow: "shadow-[0_0_20px_hsl(0_75%_50%/0.08)]",
    accent: "hsl(0 75% 50%)",
  },
  sports: {
    label: "Sports",
    emoji: "🏆",
    bg: "bg-[hsl(145_60%_40%/0.1)]",
    border: "border-[hsl(145_60%_40%/0.3)]",
    text: "text-[hsl(145_60%_40%)]",
    glow: "shadow-[0_0_20px_hsl(145_60%_40%/0.08)]",
    accent: "hsl(145 60% 40%)",
  },
};

type Props = {
  game: Game;
  setGame: (g: Game) => void;
  totalDecks: number;
  totalVotes: number;
  onGameChange: () => void;
};

const CommunityHero = ({ game, setGame, totalDecks, totalVotes, onGameChange }: Props) => {
  const cfg = GAME_CONFIG[game];

  return (
    <div className={`relative overflow-hidden rounded-2xl border ${cfg.border} ${cfg.bg} p-6 transition-all duration-300`}>
      {/* Ambient decorations */}
      <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-primary/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-primary/5 blur-3xl" />
      <div className="pointer-events-none absolute right-1/3 top-1/2 h-20 w-20 rounded-full bg-primary/3 blur-2xl" />

      <div className="relative space-y-4">
        {/* Title row */}
        <div className="flex items-center gap-3">
          <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${cfg.bg} border ${cfg.border} shadow-sm`}>
            <Trophy className={`h-5 w-5 ${cfg.text}`} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Community Decks</h1>
            <p className="text-xs text-muted-foreground">
              Discover &amp; vote on decks built by the community
            </p>
          </div>
        </div>

        {/* Game pills */}
        <div className="flex flex-wrap gap-2">
          {(Object.keys(GAME_CONFIG) as Game[]).map((g) => {
            const c = GAME_CONFIG[g];
            const active = game === g;
            return (
              <button
                key={g}
                onClick={() => { setGame(g); onGameChange(); }}
                className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  active
                    ? `${c.bg} ${c.border} ${c.text} shadow-sm ${c.glow}`
                    : "border-border/50 bg-card/50 text-muted-foreground hover:border-border hover:bg-card hover:text-foreground"
                }`}
              >
                <span className="text-sm">{c.emoji}</span>
                {c.label}
                {active && totalDecks > 0 && (
                  <Badge variant="secondary" className="ml-1 h-4 px-1.5 text-[9px] font-bold">
                    {totalDecks}
                  </Badge>
                )}
              </button>
            );
          })}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-6 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5" />
            <strong className="text-foreground tabular-nums">{totalDecks}</strong> {totalDecks === 1 ? "deck" : "decks"}
          </span>
          <span className="flex items-center gap-1.5">
            <ThumbsUp className="h-3.5 w-3.5" />
            <strong className="text-foreground tabular-nums">{totalVotes}</strong> {totalVotes === 1 ? "vote" : "votes"}
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5" />
            Community
          </span>
        </div>
      </div>
    </div>
  );
};

export default CommunityHero;
