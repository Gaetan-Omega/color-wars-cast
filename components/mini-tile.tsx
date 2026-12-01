"use client";

import { useEffect, useState } from "react";
import { Board } from "@/components/board";
import type { TileData } from "@/lib/cast/tiles";

/** A small silent preview of another game. It loops; click to bring it to the middle. */
export function MiniTile({
  tile,
  offset,
  loading,
  onSelect,
  tabbable = true,
}: {
  tile: TileData;
  offset: number;
  loading: boolean;
  onSelect: () => void;
  tabbable?: boolean;
}) {
  const [i, setI] = useState(offset % tile.frames.length);
  useEffect(() => {
    const timer = setInterval(
      () => setI((n) => (n + 1) % tile.frames.length),
      600,
    );
    return () => clearInterval(timer);
  }, [tile.frames.length]);
  const f = tile.frames[i % tile.frames.length];
  return (
    <button
      type="button"
      onClick={onSelect}
      tabIndex={tabbable ? 0 : -1}
      aria-label={`Watch ${tile.red} vs ${tile.blue}`}
      className={`relative block w-full overflow-hidden rounded-lg border bg-card text-left transition hover:border-foreground/60 ${loading ? "animate-pulse opacity-60" : ""}`}
    >
      <div className="flex items-center gap-1.5 px-2 pt-1.5 text-xs font-bold">
        <span className="rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
          Live
        </span>
        <span className="truncate text-red-team-soft">{tile.red}</span>
        <span aria-hidden>⚔️</span>
        <span className="truncate text-blue-team-soft">{tile.blue}</span>
      </div>
      <Board board={f.board} label={`${tile.red} vs ${tile.blue}`} />
      <div className="flex items-center justify-between gap-1 px-2 py-1 text-xs">
        <span className="truncate text-red-team-soft">
          {tile.red} {f.red}
        </span>
        <span className="truncate text-blue-team-soft">
          {f.blue} {tile.blue}
        </span>
      </div>
    </button>
  );
}
