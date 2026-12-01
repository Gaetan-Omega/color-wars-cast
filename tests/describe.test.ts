// @vitest-environment node
import { describe, expect, it } from "vitest";
import { describeUpdate } from "@/lib/cast/describe";
import {
  ENERGY_TAGS,
  pregameUpdate,
  stateAt,
  summarizeSince,
} from "@/lib/cast/events";
import { listGames, loadGame } from "@/lib/cast/game";

describe("describeUpdate", () => {
  it("starts with the energy tag, names both players, stays short", async () => {
    const game = await loadGame((await listGames())[0].id);
    const last = game.turns.length - 1;
    const u = summarizeSince(game, 0, Math.min(60, last), 2);
    const text = describeUpdate(u, stateAt(game, u.turn));
    expect(text.startsWith(ENERGY_TAGS[u.energy] + " ")).toBe(true);
    expect(text).toContain(game.red);
    expect(text).toContain(game.blue);
    expect(text.split(/\s+/).length).toBeLessThanOrEqual(60);
    const pre = describeUpdate(pregameUpdate(game), stateAt(game, 0));
    expect(pre).toContain(game.red);
  });
});
