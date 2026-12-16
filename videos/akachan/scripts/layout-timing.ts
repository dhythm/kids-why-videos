// せりふの ながさ（voiceover-manifest.json）から、narration.json の at と シーンの ながさ（durations.ts）を きめなおす
// つかいかた: node scripts/layout-timing.ts（npm run voiceover の あとに）
import { readFileSync, writeFileSync } from "node:fs";
import { layoutTimeline } from "../src/lib/layout.ts";

// 絵を みせる ために、せりふの まえに さらに あける ま（フレーム）
const EXTRA: Record<string, number> = {
  s01_a: 15,
  s01_b: 15,
  s01_c: 30,
  s02_b: 15,
  s03_b: 15,
  s03_c: 30,
  s04_b: 15,
  s04_c: 15,
  s05_b: 25,
  s05_c: 30,
  s06_b: 20,
  s06_c: 25,
  s07_b: 25,
  s07_c: 20,
  s08_b: 25,
  s08_c: 20,
  s09_b: 10,
  s09_c: 20,
};

try {
  const lines = JSON.parse(readFileSync("src/narration.json", "utf8"));
  const manifest = JSON.parse(readFileSync("src/voiceover-manifest.json", "utf8"));
  const out = layoutTimeline(lines, manifest, { fps: 30, firstAt: 25, gap: 36, tail: 50, transition: 20, extra: EXTRA });
  writeFileSync("src/narration.json", "[\n" + out.lines.map((l) => "  " + JSON.stringify(l)).join(",\n") + "\n]\n");
  writeFileSync(
    "src/lib/durations.ts",
    `/** シーンごとの ながさ（フレーム）。scripts/layout-timing.ts で せりふの ながさから きめた */\nexport const DURATIONS = [${out.durations.join(", ")}];\n`,
  );
  const total = out.durations.reduce((a, d) => a + d, 0) - 20 * (out.durations.length - 1);
  console.log(`durations: ${out.durations.join(", ")}（ぜんぶで ${(total / 30).toFixed(1)} びょう）`);
} catch (e) {
  console.error("layout failed:", e instanceof Error ? e.message : e);
  process.exit(1);
}
