import { createContext, useContext, useState, ReactNode } from "react";

export type Game = "mtg" | "yugioh" | "pokemon" | "onepiece" | "sports";

type GameContextType = {
  game: Game;
  setGame: (game: Game) => void;
  gameLabel: string;
};

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider = ({ children }: { children: ReactNode }) => {
  const [game, setGame] = useState<Game>(() => {
    return (localStorage.getItem("selected-game") as Game) || "mtg";
  });

  const handleSetGame = (g: Game) => {
    setGame(g);
    localStorage.setItem("selected-game", g);
  };

  const gameLabel = game === "mtg" ? "Magic: The Gathering" : game === "yugioh" ? "Yu-Gi-Oh!" : game === "onepiece" ? "One Piece TCG" : game === "sports" ? "Sports Cards" : "Pokémon TCG";

  return (
    <GameContext.Provider value={{ game, setGame: handleSetGame, gameLabel }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGameContext = () => {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGameContext must be used within GameProvider");
  return ctx;
};
