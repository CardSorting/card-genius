import { Sparkles } from "lucide-react";
import { GAME_CONFIG } from "./CommunityHero";
import type { Game } from "@/hooks/useGameContext";

type Props = {
  game: Game;
  search: string;
};

const CommunityEmptyState = ({ game, search }: Props) => {
  const cfg = GAME_CONFIG[game];

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed py-20">
      <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${cfg.bg} border ${cfg.border}`}>
        <Sparkles className={`h-7 w-7 ${cfg.text}`} />
      </div>
      <div className="text-center">
        <p className="text-base font-medium text-muted-foreground">
          {search ? `No decks matching "${search}"` : `No ${cfg.label} decks published yet`}
        </p>
        <p className="mt-1.5 text-sm text-muted-foreground/60">
          {search ? "Try adjusting your search terms" : "Be the first — publish a deck from your Saved Decks!"}
        </p>
      </div>
    </div>
  );
};

export default CommunityEmptyState;
