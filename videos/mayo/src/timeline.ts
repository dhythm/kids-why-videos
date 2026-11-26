import narration from "./narration.json";
import manifest from "./voiceover-manifest.json";
import { FPS, TAILS, TRANSITION } from "./lib/config";
import { Cue, layout, Line, Manifest } from "./lib/script";

/** 台本と おんせいの ながさから つくった タイムライン */
export const TL = layout(
  narration as Line[],
  manifest as Manifest,
  FPS,
  TAILS,
  TRANSITION,
);

/** せりふの タイミング（シーンの なかの フレーム） */
export function cue(id: string): Cue {
  const c = TL.cues[id];
  if (!c) {
    throw new Error(`台本に ない せりふです: ${id}`);
  }
  return c;
}

/** おんせいが できている せりふ */
export const VOICED = (narration as Line[]).filter(
  (l) => (manifest as Manifest)[l.id] !== undefined,
);
