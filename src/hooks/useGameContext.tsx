import { createContext, useContext, useState, ReactNode } from "react";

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
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGameContext must be used within GameProvider");
  return ctx;
};
