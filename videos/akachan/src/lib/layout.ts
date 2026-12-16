import type { NarrationLine, VoiceManifest } from "./cues.ts";

export type LayoutOptions = {
  fps: number;
  firstAt: number; // シーンの さいしょの せりふを はじめる フレーム
  gap: number; // せりふと せりふの あいだ
  tail: number; // さいごの せりふの あとの ま
  transition: number; // つぎの シーンへの きりかえ
  extra?: Record<string, number>; // この せりふの まえに さらに あける ま（絵を みせる じかん）
};

/**
 * せりふの ながさから、せりふの はじまり（at）と シーンの ながさを きめる。
 * シーンの ながさは「さいごの せりふの おわり + tail + transition」。
 */
export function layoutTimeline(
  lines: NarrationLine[],
  manifest: VoiceManifest,
  o: LayoutOptions,
): { lines: NarrationLine[]; durations: number[] } {
  const out: NarrationLine[] = [];
  const ends: number[] = [];
  for (const l of lines) {
    const m = manifest[l.id];
    if (!m) {
      throw new Error(`ナレーション音声がありません: ${l.id}`);
    }
    const frames = Math.ceil(m.duration * o.fps);
    const prevEnd = ends[l.scene];
    const extra = o.extra?.[l.id] ?? 0;
    const at = (prevEnd === undefined ? o.firstAt : prevEnd + o.gap) + extra;
    out.push({ ...l, at });
    ends[l.scene] = at + frames;
  }
  const durations = Array.from({ length: ends.length }, (_, i) => (ends[i] ?? 0) + o.tail + o.transition);
  return { lines: out, durations };
}
