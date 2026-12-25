// こえの ながさから じかんわり（src/timeline.json）と くちの うごき（src/envelope.json）を つくる
// つかいかた: node scripts/plan-timeline.ts（npm run voiceover の あとに）
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { planTimeline } from "../src/lib/plan.ts";

const FPS = 24;
const SHOTS = [
  { id: "river", lead: 1.8, tail: 1.3 },
  { id: "turn", lead: 0.5, tail: 0.9 },
  { id: "spin", lead: 0.35, tail: 1.3 },
  { id: "title", lead: 0.7, tail: 1.5 },
  { id: "slow", lead: 0.5, tail: 1.1 },
  { id: "why", lead: 0.4, tail: 1.2 },
  { id: "visitor", lead: 0.6, tail: 1.9 },
  { id: "voice", lead: 0.6, tail: 1.3 },
  { id: "name", lead: 0.5, tail: 0.7 },
  { id: "sign", lead: 0.4, tail: 1.0 },
  { id: "fish", lead: 0.9, tail: 1.4 },
  { id: "toilet", lead: 0.6, tail: 1.3 },
  { id: "goodbye", lead: 0.6, tail: 2.6 },
];
// 絵を みせる ために せりふの まえに あける ま（びょう）
const BEFORE: Record<string, number> = { a02: 0.9, d02: 0.6, d03: 0.5, e02: 0.7, f02: 0.8, g02: 1.9, j02: 0.7, j03: 0.7, k02: 0.4 };

/** 1コマごとの こえの おおきさ（0〜1） */
function envelope(file: string): number[] {
  const rate = 12000;
  const pcm = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-ac", "1", "-ar", String(rate), "-f", "s16le", "-"], { maxBuffer: 1 << 26 });
  const x = new Int16Array(pcm.buffer, pcm.byteOffset, pcm.byteLength >> 1);
  const n = rate / FPS;
  const rms: number[] = [];
  for (let i = 0; i < x.length; i += n) {
    const w = x.subarray(i, i + n);
    rms.push(Math.sqrt(w.reduce((a, v) => a + v * v, 0) / w.length));
  }
  const peak = [...rms].sort((a, b) => a - b)[Math.floor(rms.length * 0.95)] || 1;
  return rms.map((v) => Number(Math.min(1, v / peak).toFixed(2)));
}

try {
  const lines = JSON.parse(readFileSync("src/narration.json", "utf8"));
  const manifest = JSON.parse(readFileSync("src/voiceover-manifest.json", "utf8"));
  const plan = planTimeline(SHOTS, lines, manifest, BEFORE, { fps: FPS, gap: 0.5 });
  writeFileSync("src/timeline.json", JSON.stringify(plan, null, 1) + "\n");
  const env = Object.fromEntries(plan.lines.map((l) => [l.id, envelope(`public/voiceover/${l.id}.mp3`)]));
  writeFileSync("src/envelope.json", JSON.stringify(env) + "\n");
  for (const s of plan.shots) {
    console.log(`${s.id.padEnd(9)} ${s.start.toFixed(2).padStart(7)}  ${s.duration.toFixed(2)}`);
  }
  console.log(`ぜんぶで ${plan.duration.toFixed(1)} びょう`);
} catch (e) {
  console.error("plan failed:", e instanceof Error ? e.message : e);
  process.exit(1);
}
