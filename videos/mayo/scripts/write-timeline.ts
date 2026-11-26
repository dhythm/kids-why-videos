// タイムライン（シーンの はじまり・ぜんたいの ながさ）を JSON に かきだす。BGM を つくる ときに つかう
// つかいかた: node scripts/write-timeline.ts out/timeline.json
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { FPS, TAILS, TRANSITION } from "../src/lib/config.ts";
import { layout } from "../src/lib/script.ts";

const out = process.argv[2];
if (!out) {
  console.error("usage: node scripts/write-timeline.ts <out.json>");
  process.exit(1);
}
try {
  const narration = JSON.parse(readFileSync("src/narration.json", "utf8"));
  const manifest = JSON.parse(
    readFileSync("src/voiceover-manifest.json", "utf8"),
  );
  const tl = layout(narration, manifest, FPS, TAILS, TRANSITION);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(
    out,
    JSON.stringify({
      starts: tl.starts.map((f) => f / FPS),
      total: tl.total / FPS,
    }) + "\n",
  );
  console.log(`wrote ${out}（${(tl.total / FPS).toFixed(1)}s）`);
} catch (e) {
  console.error(
    "timeline の かきだしに しっぱい:",
    e instanceof Error ? e.message : e,
  );
  process.exit(1);
}
