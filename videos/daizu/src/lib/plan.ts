import type { VoiceManifest } from "./cues.ts";

export type ScriptLine = { id: string; shot: string; who: string; text: string; tts?: string };
export type ShotSpec = { id: string; lead: number; tail: number };
export type PlannedLine = { id: string; shot: string; who: string; text: string; start: number; duration: number };
export type PlannedShot = { id: string; start: number; duration: number };
export type Plan = { fps: number; duration: number; shots: PlannedShot[]; lines: PlannedLine[] };

/** こえの ながさから、ばめんと せりふの じかんわり（びょう・ぜんたいの はじめから）を つくる */
export function planTimeline(
  specs: ShotSpec[],
  lines: ScriptLine[],
  manifest: VoiceManifest,
  before: Record<string, number>,
  opts: { fps: number; gap: number },
): Plan {
  const snap = (v: number) => Math.ceil(v * opts.fps - 1e-6) / opts.fps;
  const unknown = lines.find((l) => !specs.some((s) => s.id === l.shot));
  if (unknown) {
    throw new Error(`しらない ばめんです: ${unknown.shot}（${unknown.id}）`);
  }
  const shots: PlannedShot[] = [];
  const planned: PlannedLine[] = [];
  let start = 0;
  for (const spec of specs) {
    let t = 0;
    lines
      .filter((l) => l.shot === spec.id)
      .forEach((l, i) => {
        const voice = manifest[l.id];
        if (!voice) {
          throw new Error(`こえが ありません: ${l.id}（npm run voiceover）`);
        }
        const at = snap(t + (before[l.id] ?? (i === 0 ? spec.lead : opts.gap)));
        planned.push({ id: l.id, shot: l.shot, who: l.who, text: l.text, start: snap(start + at), duration: voice.duration });
        t = at + voice.duration;
      });
    const duration = snap(t + spec.tail);
    shots.push({ id: spec.id, start, duration });
    start = snap(start + duration);
  }
  return { fps: opts.fps, duration: start, shots, lines: planned };
}
