import { test } from "node:test";
import assert from "node:assert/strict";
import { bgmVolume, layout, lineFrames, sceneStarts } from "./script.ts";
import narration from "../narration.json" with { type: "json" };
import manifest from "../voiceover-manifest.json" with { type: "json" };
import { TAILS, TRANSITION } from "./config.ts";

const line = (id: string, scene: number, gap: number, text = "あいう") => ({
  id,
  scene,
  gap,
  text,
});

test("lineFrames: おんせいが あれば その ながさ（きりあげ）", () => {
  assert.equal(
    lineFrames(line("a", 0, 0), { a: { duration: 1.01, hash: "" } }, 30),
    31,
  );
});

test("lineFrames: おんせいが まだ なければ もじの かずから みつもる（くうはくは かぞえない）", () => {
  const short = lineFrames(line("a", 0, 0, "あい う"), {}, 30);
  const long = lineFrames(line("a", 0, 0, "あいうえおかきくけこ"), {}, 30);
  assert.equal(short, lineFrames(line("a", 0, 0, "あいう"), {}, 30));
  assert.ok(long > short);
});

test("layout: せりふは gap だけ あけて じゅんばんに ならぶ", () => {
  const m = { a: { duration: 1, hash: "" }, b: { duration: 2, hash: "" } };
  const tl = layout([line("a", 0, 10), line("b", 0, 20)], m, 30, [15], 20);
  assert.deepEqual(tl.cues.a, { scene: 0, at: 10, end: 40, from: 10 });
  assert.deepEqual(tl.cues.b, { scene: 0, at: 60, end: 120, from: 60 });
  // さいごの せりふ + tail + きりかえ
  assert.deepEqual(tl.durations, [155]);
  assert.equal(tl.total, 155);
});

test("layout: つぎの シーンは きりかえの ぶん かさなって はじまる", () => {
  const m = { a: { duration: 1, hash: "" }, b: { duration: 1, hash: "" } };
  const tl = layout([line("a", 0, 10), line("b", 1, 30)], m, 30, [0, 0], 20);
  assert.deepEqual(tl.durations, [60, 80]);
  assert.deepEqual(tl.starts, [0, 40]);
  assert.equal(tl.cues.b.from, 70);
  assert.equal(tl.total, 120);
});

test("layout: せりふが かさならない（つくりかたから かならず）", () => {
  const tl = layout(narration, manifest, 30, TAILS, TRANSITION);
  const cues = Object.values(tl.cues).sort((a, b) => a.from - b.from);
  for (let i = 0; i < cues.length - 1; i++) {
    const len = cues[i].end - cues[i].at;
    assert.ok(cues[i].from + len < cues[i + 1].from);
  }
});

test("いまの 台本: シーンの かずと TAILS の かずが あう・id が かぶらない", () => {
  const scenes = new Set(narration.map((l) => l.scene));
  assert.equal(scenes.size, TAILS.length);
  assert.equal(new Set(narration.map((l) => l.id)).size, narration.length);
});

test("sceneStarts: トランジションぶん かさなって はじまる", () => {
  assert.deepEqual(sceneStarts([100, 200, 300], 20), [0, 80, 260]);
});

test("bgmVolume: ナレーション中は ちいさく、それいがいは もとの おおきさ", () => {
  const spans = [{ from: 100, frames: 60 }];
  assert.equal(bgmVolume(0, spans, 0.5, 0.2), 0.5);
  assert.equal(bgmVolume(130, spans, 0.5, 0.2), 0.2);
  assert.equal(bgmVolume(300, spans, 0.5, 0.2), 0.5);
  const mid = bgmVolume(95, spans, 0.5, 0.2);
  assert.ok(mid > 0.2 && mid < 0.5);
});
