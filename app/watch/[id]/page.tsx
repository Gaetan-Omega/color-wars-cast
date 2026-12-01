import Link from "next/link";
import { Suspense } from "react";
import { LiveWall } from "@/components/live-wall";
import { Replay } from "@/components/replay";
import { SiteHeader } from "@/components/site-header";

// A stream layout: the main game and the commentator in the middle, and
// small silent tiles of other games on both sides.
export default function WatchPage({ params }: PageProps<"/watch/[id]">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[1500px] flex-1 flex-col gap-4 px-4 py-6">
        <Link
          href="/"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← All games
        </Link>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)_minmax(0,1fr)]">
          <div className="order-2 grid grid-cols-3 gap-3 lg:order-1 lg:grid-cols-1 lg:content-start">
            <Suspense fallback={null}>
              <LiveWall params={params} side="left" />
            </Suspense>
          </div>
          <div className="order-1 flex min-w-0 flex-col gap-4 lg:order-2">
            <Suspense
              fallback={
                <p className="text-muted-foreground">Loading the replay…</p>
              }
            >
              <Replay params={params} />
            </Suspense>
          </div>
          <div className="order-3 grid grid-cols-3 gap-3 lg:grid-cols-1 lg:content-start">
            <Suspense fallback={null}>
              <LiveWall params={params} side="right" />
            </Suspense>
          </div>
        </div>
      </main>
    </>
  );
}
