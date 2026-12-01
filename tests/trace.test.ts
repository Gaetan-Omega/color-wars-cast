// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TracedLine } from "@/lib/live/report";

const end = vi.fn();
const startObservation = vi.fn<(...a: unknown[]) => { end: typeof end }>(
  () => ({ end }),
);
vi.mock("@langfuse/tracing", () => ({
  startObservation: (...a: unknown[]) => startObservation(...a),
  propagateAttributes: (_p: unknown, fn: () => void) => fn(),
}));
let configured = true;
vi.mock("@/lib/ai/langfuse", () => ({
  isLangfuseConfigured: () => configured,
  traceParent: async () => ({ traceId: "t", spanId: "s", traceFlags: 1 }),
}));

const line = {
  broadcastId: "b1",
  gameId: "g1",
  line: 2,
  energy: "HUGE",
  update: "u",
  transcript: "said",
  sentAt: "2026-01-01T00:00:00Z",
  firstAudioAt: "2026-01-01T00:00:01Z",
  endedAt: "2026-01-01T00:00:03Z",
  latencyMs: 1000,
  audioSeconds: 2,
  model: "m",
  voice: "Fenrir",
  persona: "Dash",
  tokens: { input: 1 },
  cost: { total: 0.1 },
} as unknown as TracedLine;

describe("traceLine", () => {
  beforeEach(() => {
    startObservation.mockClear();
    end.mockClear();
    configured = true;
  });

  it("sends a commentary-line generation", async () => {
    const { traceLine } = await import("@/lib/cast/trace");
    await traceLine(line);
    const [name, body, opts] = startObservation.mock.calls[0] as [
      string,
      Record<string, unknown>,
      Record<string, unknown>,
    ];
    expect(name).toBe("commentary-line");
    expect(opts.asType).toBe("generation");
    expect(body.costDetails).toEqual({ total: 0.1 });
    expect(body.metadata).toMatchObject({ gameId: "g1", voice: "Fenrir" });
    expect(end).toHaveBeenCalled();
  });

  it("sends nothing without keys", async () => {
    configured = false;
    const { traceLine } = await import("@/lib/cast/trace");
    await traceLine(line);
    expect(startObservation).not.toHaveBeenCalled();
  });
});
