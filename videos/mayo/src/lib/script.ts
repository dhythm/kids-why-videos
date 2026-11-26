/**
 * 台本（narration.json）から タイムラインを つくる。
 * せりふは「まえの せりふが おわってから gap フレーム あけて」はなしはじめる。
 * おんせいの ながさが かわっても、絵の タイミングは せりふに ついて いく。
 */

export type Line = {
  id: string;
  scene: number;
  gap: number;
  text: string;
  seed?: number; // おんせいを つくる ときの seed（かえると よみかたが かわる）
};
export type Manifest = Record<string, { duration: number; hash: string }>;
/** at / end: シーンの なかの フレーム。from: ぜんたいの フレーム */
export type Cue = { scene: number; at: number; end: number; from: number };
export type Timeline = {
  cues: Record<string, Cue>;
  durations: number[];
  starts: number[];
  total: number;
};

const SEC_PER_CHAR = 0.17; // おんせいが まだ ない ときの みつもり

export function lineFrames(
  line: Line,
  manifest: Manifest,
  fps: number,
): number {
  const m = manifest[line.id];
  if (m) {
    return Math.ceil(m.duration * fps);
  }
  const chars = Array.from(line.text.replace(/\s/g, "")).length;
  return Math.ceil(Math.max(0.8, chars * SEC_PER_CHAR) * fps);
}

/** 各シーンが ぜんたいの なんフレームめから はじまるか（トランジションで かさなる） */
export function sceneStarts(durations: number[], transition: number): number[] {
  const starts: number[] = [];
  let t = 0;
  for (const d of durations) {
    starts.push(t);
    t += d - transition;
  }
  return starts;
}

export function layout(
  lines: Line[],
  manifest: Manifest,
  fps: number,
  tails: number[],
  transition: number,
): Timeline {
  const local: Record<string, { scene: number; at: number; end: number }> = {};
  const ends: number[] = tails.map(() => 0);
  for (const l of lines) {
    if (l.scene < 0 || l.scene >= tails.length) {
      throw new Error(
        `シーン番号が おかしい せりふ: ${l.id}（scene ${l.scene}）`,
      );
    }
    if (local[l.id]) {
      throw new Error(`せりふの id が かぶっています: ${l.id}`);
    }
    const at = ends[l.scene] + l.gap;
    const end = at + lineFrames(l, manifest, fps);
    local[l.id] = { scene: l.scene, at, end };
    ends[l.scene] = end;
  }
  const durations = ends.map((e, i) => e + tails[i] + transition);
  const starts = sceneStarts(durations, transition);
  const cues: Record<string, Cue> = {};
  for (const [id, c] of Object.entries(local)) {
    cues[id] = { ...c, from: starts[c.scene] + c.at };
  }
  const total =
    durations.reduce((a, d) => a + d, 0) - transition * (durations.length - 1);
  return { cues, durations, starts, total };
}

/** ナレーション中は BGM を ちいさく（前後 ramp フレームで なめらかに） */
export function bgmVolume(
  frame: number,
  spans: { from: number; frames: number }[],
  base: number,
  ducked: number,
  ramp = 10,
): number {
  let duck = 0;
  for (const c of spans) {
    const start = c.from;
    const end = c.from + c.frames;
    let k = 0;
    if (frame >= start && frame <= end) {
      k = 1;
    } else if (frame > start - ramp && frame < start) {
      k = (frame - (start - ramp)) / ramp;
    } else if (frame > end && frame < end + ramp) {
      k = 1 - (frame - end) / ramp;
    }
    duck = Math.max(duck, k);
  }
  return base + (ducked - base) * duck;
}
