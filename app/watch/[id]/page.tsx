import Link from "next/link";
import { Suspense } from "react";
import { LiveWall } from "@/components/live-wall";
import { SiteHeader } from "@/components/site-header";

// A stream layout: the main game and the commentator in the middle, and
// small silent tiles of other games around it. Clicking a tile swaps it in.
export default function WatchPage({ params }: PageProps<"/watch/[id]">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[1500px] flex-1 flex-col gap-2 px-4 py-3 lg:h-[calc(100dvh-4rem)] lg:flex-none lg:overflow-hidden">
        <Link
          href="/"
          className="text-sm text-muted-foreground hover:text-foreground lg:hidden"
        >
          ← All games
        </Link>
        <Suspense
          fallback={
            <p className="text-muted-foreground">Loading the replay…</p>
          }
        >
          <LiveWall params={params} />
        </Suspense>
      </main>
    </>
  );
}
