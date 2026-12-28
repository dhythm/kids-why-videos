// 全編を いくつかに わけて 書き出し、つなぐ。
// 1つの タブが コマを じゅんばんに かくので、2コマ おなじ 絵を かきなおさずに すむ
import { execFile } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
const PARTS = Number(process.env.PARTS ?? 4);
const OUT = process.argv[2];
const run = (cmd, args) => promisify(execFile)(cmd, args, { maxBuffer: 1 << 28 });
const T = JSON.parse(readFileSync("src/timeline.json", "utf8"));
const ONES = readFileSync("src/three/scenes.ts", "utf8").match(/ON_ONES[^=]*=\s*\[([^\]]*)\]/)[1];
const total = Number(/durationInFrames=\{(\d+)\}/.exec(readFileSync("src/Root.tsx", "utf8"))?.[1] ?? process.env.FRAMES ?? Math.round(T.duration * T.fps));
// コマごとに、あたらしく 絵を かくか
const fresh = Array.from({ length: total }, (_, f) => {
  const s = [...T.shots].reverse().find((x) => f / T.fps >= x.start - 1e-6) ?? T.shots[0];
  return ONES.includes(`"${s.id}"`) || Math.round((f / T.fps - s.start) * T.fps) % 2 === 0;
});
const draws = fresh.filter(Boolean).length, cuts = [0];
let n = 0;
fresh.forEach((d, f) => { if (d && n++ >= (draws * cuts.length) / PARTS && cuts.length < PARTS) cuts.push(f); });
cuts.push(total);
const dir = mkdtempSync(join(tmpdir(), "kadomatsu-")), t0 = Date.now();
process.on("exit", () => rmSync(dir, { recursive: true, force: true }));
mkdirSync("out", { recursive: true });
console.log(`${total}コマ（かくのは ${draws}まい）を ${PARTS}つに わけて 書き出す`);
await run("npx", ["remotion", "bundle", "src/index.ts", `--out-dir=${dir}/site`]);
await Promise.all([
  run("npx", ["remotion", "render", `${dir}/site`, "Kadomatsu", `${dir}/a.wav`, "--codec=wav", "--timeout=240000", `--props={"soundOnly":true}`]),
  ...cuts.slice(0, -1).map(async (a, i) => {
    await run("npx", ["remotion", "render", `${dir}/site`, "Kadomatsu", `${dir}/${i}.mp4`, `--frames=${a}-${cuts[i + 1] - 1}`, "--muted", "--codec=h264", "--crf=17", "--color-space=bt709", "--gl=angle", "--concurrency=1", "--timeout=240000"]);
    console.log(`${i + 1}つめ おわり（${Math.round((Date.now() - t0) / 1000)}びょう）`);
  }),
]);
writeFileSync(`${dir}/list.txt`, cuts.slice(0, -1).map((_, i) => `file '${i}.mp4'`).join("\n"));
await run("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", `${dir}/list.txt`, "-i", `${dir}/a.wav`, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", OUT]);
console.log(`できた: ${OUT}（${Math.round((Date.now() - t0) / 1000)}びょう）`);
