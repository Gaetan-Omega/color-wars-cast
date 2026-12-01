import { MiniTile, type TileData } from "@/components/mini-tile";
import { listGames, loadGame } from "@/lib/cast/game";

const TILES = 6;
const FRAMES = 30;

/** Six other games as small silent tiles, like a stream's side screens. */
export async function LiveWall({
  params,
  side,
}: {
  params: Promise<{ id: string }>;
  side: "left" | "right";
}) {
  const { id } = await params;
  const games = listGames();
  const at = Math.max(
    0,
    games.findIndex((g) => g.id === id),
  );
  // The next six games after this one; left gets the 1st, 3rd, 5th.
  const picks = Array.from(
    { length: TILES },
    (_, k) => games[(at + 1 + k) % games.length],
  ).filter((_, k) => (side === "left" ? k % 2 === 0 : k % 2 === 1));
  const tiles: TileData[] = await Promise.all(
    picks.map(async (g) => {
      const game = await loadGame(g.id);
      const step = Math.max(1, Math.floor(game.turns.length / FRAMES));
      const frames = game.turns
        .filter((_, n) => n % step === 0)
        .map((t) => ({ board: t.board, red: t.red, blue: t.blue }));
      return { id: g.id, red: game.red, blue: game.blue, frames };
    }),
  );
  return (
    <>
      {tiles.map((tile, k) => (
        <MiniTile key={tile.id} tile={tile} offset={k * 7} />
      ))}
    </>
  );
}
