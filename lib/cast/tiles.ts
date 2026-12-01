// The small silent previews of other games (pure code, safe in the browser).
import type { Game } from "@/lib/cast/types";

export type TileData = {
  id: string;
  red: string;
  blue: string;
  /** A few boards from the game, in order, with each side's squares. */
  frames: { board: string; red: number; blue: number }[];
};

const FRAMES = 30;

/** A preview of a game: about 30 boards spread over all its turns. */
export function tileOf(game: Game): TileData {
  const step = Math.max(1, Math.floor(game.turns.length / FRAMES));
  return {
    id: game.id,
    red: game.red,
    blue: game.blue,
    frames: game.turns
      .filter((_, n) => n % step === 0)
      .map((t) => ({ board: t.board, red: t.red, blue: t.blue })),
  };
}
