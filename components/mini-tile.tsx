"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Board } from "@/components/board";

export type TileData = {
  id: string;
  red: string;
  blue: string;
  /** A few boards from the game, in order, with each side's squares. */
  frames: { board: string; red: number; blue: number }[];
};

/** A small silent preview of another game. It loops; click to watch it. */
export function MiniTile({ tile, offset }: { tile: TileData; offset: number }) {
  const [i, setI] = useState(offset % tile.frames.length);
  useEffect(() => {
    const timer = setInterval(
      () => setI((n) => (n + 1) % tile.frames.length),
      600,
    );
    return () => clearInterval(timer);
  }, [tile.frames.length]);
  const f = tile.frames[i];
  return (
    <Link
      href={`/watch/${tile.id}`}
      className="group relative block overflow-hidden rounded-lg border bg-card transition hover:border-foreground/60"
    >
      <span className="absolute left-1.5 top-1.5 z-10 rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
        Live
      </span>
      <Board board={f.board} label={`${tile.red} vs ${tile.blue}`} />
      <div className="flex items-center justify-between gap-1 px-2 py-1 text-xs">
        <span className="truncate text-red-team-soft">
          {tile.red} {f.red}
        </span>
        <span className="truncate text-blue-team-soft">
          {f.blue} {tile.blue}
        </span>
      </div>
    </Link>
  );
}
