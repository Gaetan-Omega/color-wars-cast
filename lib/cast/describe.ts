// Module 6, Step 2: what the live commentator is told. Each time it finishes
// a line, the app sums up what happened since (lib/cast/events.ts) and sends
// this text to the commentator, who answers it out loud in its own words.
//
// Rules (specs/module-6/spec.md section 1): start with the energy tag, at most
// 60 words, name both players, give the score only when showScore is true,
// vary the wording, and never say who wins before the final.
import { ENERGY_TAGS } from "@/lib/cast/events";
import type { LiveState, LiveUpdate } from "@/lib/cast/events";
import type { Side, Standing } from "@/lib/cast/types";

const MAX_WORDS = 60;

const name = (state: LiveState, side: Side) =>
  side === "red" ? state.red : state.blue;
const other = (side: Side): Side => (side === "red" ? "blue" : "red");
const plural = (n: number, one: string, many = `${one}s`) =>
  `${n} ${n === 1 ? one : many}`;

/** Pick one wording by line number, so two lines in a row start differently. */
const rotate = (line: number, options: string[]) =>
  options[Math.abs(line) % options.length];

const record = (s: Standing | null) =>
  s ? `seed ${s.rank}, ${s.w}-${s.d}-${s.l}, ${s.points} points` : "a newcomer";

function scoreText(state: LiveState) {
  return `Score now: ${state.red} ${state.score.red}, ${state.blue} ${state.score.blue}.`;
}

function gapNow(state: LiveState) {
  const gap = state.score.red - state.score.blue;
  if (gap === 0) return "It is dead level.";
  const side: Side = gap > 0 ? "red" : "blue";
  return `${name(state, side)} is ${Math.abs(gap)} squares ahead.`;
}

/** The one or two best facts for a play update. */
function playFacts(u: LiveUpdate, s: LiveState): string {
  const facts: string[] = [];
  if (u.comeback) {
    facts.push(
      `${name(s, u.comeback.side)} was ${u.comeback.behind} squares behind and now leads!`,
    );
  } else if (u.leadChanges.length > 0) {
    const last = u.leadChanges[u.leadChanges.length - 1];
    facts.push(
      `${name(s, last.side)} grabs the lead${u.leadChanges.length > 1 ? ` after the lead swapped ${u.leadChanges.length} times` : ""}.`,
    );
  }
  if (u.swing) {
    facts.push(
      `${name(s, u.swing.side)} moved the gap by ${u.swing.amount} squares in a few turns.`,
    );
  }
  if (u.flipped > 0 && facts.length < 2) {
    facts.push(`${plural(u.flipped, "square")} changed color.`);
  }
  if (u.bombs > 0 && facts.length < 2) {
    facts.push(`${plural(u.bombs, "bomb")} went off.`);
  }
  if (facts.length === 0) {
    const { gained } = u;
    if (gained.red !== 0 || gained.blue !== 0) {
      facts.push(
        `${s.red} gained ${gained.red} squares, ${s.blue} gained ${gained.blue}.`,
      );
    }
    facts.push(story(u, s));
  }
  return facts.slice(0, 2).join(" ");
}

/** A story from the running stats when nothing big is new. */
function story(u: LiveUpdate, s: LiveState): string {
  const left = s.lastTurn - s.turn;
  const options: string[] = [];
  if (s.stalled) {
    options.push(
      `${name(s, s.stalled.side)} has not added a square in ${s.stalled.turns} turns.`,
    );
  }
  const { red, blue } = s.momentum;
  if (red !== blue) {
    const side: Side = red > blue ? "red" : "blue";
    options.push(
      `${name(s, side)} has the momentum lately, ${Math.max(red, blue)} squares to ${Math.min(red, blue)}.`,
    );
  }
  if (s.longestLead) {
    options.push(
      `${name(s, s.longestLead.side)} has held the longest lead so far, ${s.longestLead.turns} turns.`,
    );
  }
  if (s.biggestSwing) {
    options.push(
      `The biggest swing so far was ${s.biggestSwing.amount} squares for ${name(s, s.biggestSwing.side)}.`,
    );
  }
  options.push(
    `${s.painted}% of the open board is painted, with ${plural(left, "turn")} to go.`,
  );
  return rotate(u.line, options);
}

/**
 * One short update about `update`, in plain English, starting with its
 * energy tag. Uses only `update` and `state` (what has happened so far).
 */
export function describeUpdate(update: LiveUpdate, state: LiveState): string {
  const { red, blue } = state;
  const tag = ENERGY_TAGS[update.energy];
  let body: string;

  switch (update.kind) {
    case "pregame":
      body = `${red} takes red, ${record(state.stakes.red)}. ${blue} takes blue, ${record(state.stakes.blue)}. Introduce them and set the stakes.`;
      break;
    case "start":
      body = `The game is on! ${red} is red, ${blue} is blue, and the board is wide open.${update.showScore ? ` ${scoreText(state)}` : ""}`;
      break;
    case "final": {
      const w = state.result?.winner;
      const verdict =
        w === "red" || w === "blue"
          ? `${name(state, w)} wins it over ${name(state, other(w))}.`
          : "It ends in a draw.";
      body = `That is the final turn. ${verdict} The score is ${red} ${state.score.red}, ${blue} ${state.score.blue}.`;
      break;
    }
    case "postgame": {
      const w = state.result?.winner;
      const verdict =
        w === "red" || w === "blue"
          ? `${name(state, w)} won against ${name(state, other(w))}.`
          : `${red} and ${blue} drew.`;
      const fact = state.biggestSwing
        ? `The biggest swing was ${state.biggestSwing.amount} squares for ${name(state, state.biggestSwing.side)}.`
        : `The lead changed ${plural(state.leadChanges, "time")}.`;
      body = `Wrap up the show. ${verdict} ${scoreText(state)} ${fact} Say goodbye.`;
      break;
    }
    default: {
      const opener = rotate(update.line, [
        `Turn ${state.turn}:`,
        `Meanwhile,`,
        `Now,`,
        `Over the last stretch,`,
        `Look at this:`,
      ]);
      const facts = playFacts(update, state);
      const tail = update.showScore
        ? ` ${scoreText(state)}`
        : update.swing || update.comeback
          ? ` ${gapNow(state)}`
          : "";
      body = `${opener} ${red} against ${blue}. ${facts}${tail}`;
    }
  }

  const words = `${tag} ${body}`.split(/\s+/);
  return words.length > MAX_WORDS
    ? words.slice(0, MAX_WORDS).join(" ")
    : words.join(" ");
}
