import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  {
    id: "mtg",
    label: "Magic: The Gathering",
    short: "MTG",
    emoji: "🧙",
    gradient: "from-amber-500/20 to-orange-600/10",
    border: "border-amber-500/20 hover:border-amber-500/40",
  },
  {
    id: "pokemon",
    label: "Pokémon",
    short: "Pokémon",
    emoji: "⚡",
    gradient: "from-yellow-400/20 to-red-500/10",
    border: "border-yellow-500/20 hover:border-yellow-500/40",
  },
  {
    id: "yugioh",
    label: "Yu-Gi-Oh!",
    short: "Yu-Gi-Oh!",
    emoji: "🃏",
    gradient: "from-purple-500/20 to-blue-600/10",
    border: "border-purple-500/20 hover:border-purple-500/40",
  },
  {
    id: "onepiece",
    label: "One Piece",
    short: "One Piece",
    emoji: "🏴‍☠️",
    gradient: "from-red-500/20 to-rose-600/10",
    border: "border-red-500/20 hover:border-red-500/40",
  },
];

interface GameCategoryCardsProps {
  activeGame: string;
  listingCounts: Record<string, number>;
}

const GameCategoryCards = ({ activeGame, listingCounts }: GameCategoryCardsProps) => {
  return (
    <section>
      <h2 className="text-lg font-black tracking-tight mb-3">Shop by Game</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.id}
            to={`/marketplace/${cat.id}`}
            className={cn(
              "group relative overflow-hidden rounded-xl border p-4 transition-all duration-200 hover:shadow-lg hover:scale-[1.02]",
              `bg-gradient-to-br ${cat.gradient} ${cat.border}`,
              activeGame === cat.id && "ring-2 ring-primary shadow-lg"
            )}
          >
            <span className="text-3xl mb-2 block">{cat.emoji}</span>
            <h3 className="text-sm font-black text-foreground">{cat.short}</h3>
            <p className="text-[10px] text-muted-foreground mt-0.5">
              {(listingCounts[cat.id] || 0).toLocaleString()} listings
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default GameCategoryCards;
