"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { MiniTile } from "@/components/mini-tile";
import { Watch } from "@/components/watch";
import { loadGameAction } from "@/lib/cast/load-action";
import { resultText, summarize } from "@/lib/cast/summary";
import { tileOf, type TileData } from "@/lib/cast/tiles";
import type { Game } from "@/lib/cast/types";

/**
 * The stream layout: the main game in the middle, six small tiles around it.
 * Clicking a tile slides that game into the middle (no page reload) and the
 * old main game takes its place in the tile ring.
 */
export function Stage({
  initial,
  initialTiles,
  aiConfigured,
}: {
  initial: Game;
  initialTiles: TileData[];
  aiConfigured: boolean;
}) {
  const [game, setGame] = useState(initial);
  const [tiles, setTiles] = useState(initialTiles);
  const [from, setFrom] = useState<"left" | "right" | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function select(index: number) {
    const tile = tiles[index];
    if (loadingId) return;
    setLoadingId(tile.id);
    startTransition(async () => {
      try {
        const next = await loadGameAction(tile.id);
        setTiles((all) => all.map((t, k) => (k === index ? tileOf(game) : t)));
        setFrom(index < 3 ? "left" : "right");
        setGame(next);
        window.history.pushState(null, "", `/watch/${next.id}`);
      } finally {
        setLoadingId(null);
      }
    });
  }

  const rail = (start: number, end: number) => {
    const list = (clone: boolean) => (
      <div
        className={
          clone
            ? "hidden flex-col gap-3 pb-3 lg:flex"
            : "grid grid-cols-3 gap-3 pb-3 lg:flex lg:flex-col"
        }
        aria-hidden={clone || undefined}
      >
        {tiles.slice(start, end).map((tile, k) => (
          <MiniTile
            key={tile.id}
            tile={tile}
            offset={(start + k) * 7}
            loading={loadingId === tile.id}
            onSelect={() => select(start + k)}
            tabbable={!clone}
          />
        ))}
      </div>
    );
    return (
      <div className="relative overflow-hidden lg:min-h-0">
        <div className="rail-down">
          {list(false)}
          {list(true)}
        </div>
      </div>
    );
  };

  const slide =
    from === "left"
      ? "stage-in-left"
      : from === "right"
        ? "stage-in-right"
        : "";

  return (
    <div className="grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)_minmax(0,1fr)]">
      <div className="order-2 flex flex-col lg:order-1 lg:min-h-0">
        {rail(0, 5)}
      </div>
      <div
        key={game.id}
        className={`order-1 flex min-w-0 flex-col gap-2 lg:order-2 lg:min-h-0 ${slide}`}
      >
        <div className="flex flex-wrap items-baseline gap-x-3">
          <Link
            href="/"
            className="hidden text-xs text-muted-foreground hover:text-foreground lg:inline"
          >
            ← All games
          </Link>
          <h1 className="text-xl font-black">
            <span className="text-red-team-soft">{game.red}</span>{" "}
            <span className="text-base font-normal text-muted-foreground">
              vs
            </span>{" "}
            <span className="text-blue-team-soft">{game.blue}</span>
          </h1>
          <p className="text-xs text-muted-foreground">
            {resultText(summarize(game))} · {game.turns.length} turns
            {game.sample &&
              " · That game was not found, so this is the first game."}
          </p>
        </div>
        <Watch game={game} aiConfigured={aiConfigured} />
      </div>
      <div className="order-3 flex flex-col lg:min-h-0">{rail(5, 10)}</div>
    </div>
  );
}
