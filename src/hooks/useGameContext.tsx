import { createContext, useContext, ReactNode } from "react";

export type Game = "yugioh";

type GameContextType = {
  game: Game;
  setGame: (game: Game) => void;
  gameLabel: string;
};

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider = ({ children }: { children: ReactNode }) => {
  const game: Game = "yugioh";
  const gameLabel = "Yu-Gi-Oh!";
  const setGame = () => { /* No-op in specialized version */ };

  return (
    <GameContext.Provider value={{ game, setGame, gameLabel }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGameContext = () => {
  return { 
    game: "yugioh" as Game, 
    gameLabel: "Yu-Gi-Oh!", 
    setGame: () => {} 
  };
};
