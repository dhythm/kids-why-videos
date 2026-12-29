import { test } from "node:test";
import assert from "node:assert/strict";
import { planTimeline } from "./plan.ts";

const line = (id: string, shot: string) => ({ id, shot, who: "narrator", text: "" });
const voice = (duration: number) => ({ duration, hash: "" });
const shots = [
  { id: "x", lead: 1, tail: 0.5 },
  { id: "y", lead: 0.5, tail: 1 },
];

test("planTimeline: せりふは lead の あと、つぎの せりふは gap を あけて はじまる", () => {
  const p = planTimeline(shots, [line("a", "x"), line("b", "x"), line("c", "y")], { a: voice(2), b: voice(1), c: voice(1) }, {}, { fps: 24, gap: 0.5 });
  assert.deepEqual(p.lines.map((l) => l.start), [1, 3.5, 5.5]);
  assert.deepEqual(p.shots.map((s) => [s.start, s.duration]), [[0, 5], [5, 2.5]]);
  assert.equal(p.duration, 7.5);
});

test("planTimeline: before で せりふごとに まを かえられる（みじかくも できる）", () => {
  const p = planTimeline(shots, [line("a", "x"), line("b", "x"), line("c", "y")], { a: voice(2), b: voice(1), c: voice(1) }, { b: 2 }, { fps: 24, gap: 0.5 });
  assert.equal(p.lines[1].start, 5);
});

test("planTimeline: じかんは ぜんぶ フレームの めもりに そろう", () => {
  const p = planTimeline(shots, [line("a", "x"), line("c", "y")], { a: voice(1.2345), c: voice(0.777) }, {}, { fps: 24, gap: 0.5 });
  const onGrid = (v: number) => Math.abs(v * 24 - Math.round(v * 24)) < 1e-6;
  assert.ok([...p.lines.map((l) => l.start), ...p.shots.map((s) => s.duration), p.duration].every(onGrid));
});

test("planTimeline: こえが ない・しらない ばめん は エラー", () => {
  assert.throws(() => planTimeline(shots, [line("a", "x")], {}, {}, { fps: 24, gap: 0.5 }), /a/);
  assert.throws(() => planTimeline(shots, [line("a", "zzz")], { a: voice(1) }, {}, { fps: 24, gap: 0.5 }), /zzz/);
});
