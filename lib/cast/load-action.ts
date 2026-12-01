"use server";

import { loadGame } from "@/lib/cast/game";
import type { Game } from "@/lib/cast/types";

/** Loads one game for the browser, so a tile can swap into the main screen. */
export async function loadGameAction(id: string): Promise<Game> {
  return loadGame(id);
}
