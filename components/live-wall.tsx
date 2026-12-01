import { Stage } from "@/components/stage";
import { isAiConfigured } from "@/lib/ai/call";
import { listGames, loadGame } from "@/lib/cast/game";
import { tileOf } from "@/lib/cast/tiles";

const TILES = 10;

/** Loads the main game and six others on the server, then hands them to the Stage. */
export async function LiveWall({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const games = listGames();
  const initial = await loadGame(id);
  const at = Math.max(
    0,
    games.findIndex((g) => g.id === initial.id),
  );
  const picks = Array.from(
    { length: TILES },
    (_, k) => games[(at + 1 + k) % games.length],
  );
  const initialTiles = await Promise.all(
    picks.map(async (g) => tileOf(await loadGame(g.id))),
  );
  return (
    <Stage
      initial={initial}
      initialTiles={initialTiles}
      aiConfigured={isAiConfigured()}
    />
  );
}
