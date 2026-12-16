import { test } from "node:test";
import assert from "node:assert/strict";
import { layoutTimeline } from "./layout.ts";

const line = (id: string, scene: number) => ({ id, scene, at: 0, text: "" });
const opts = { fps: 30, firstAt: 20, gap: 30, tail: 40, transition: 20 };

test("layoutTimeline: シーンの さいしょの せりふは firstAt から", () => {
  const { lines } = layoutTimeline([line("a", 0), line("b", 1)], { a: { duration: 1, hash: "" }, b: { duration: 1, hash: "" } }, opts);
  assert.deepEqual(
    lines.map((l) => l.at),
    [20, 20],
  );
});

test("layoutTimeline: おなじ シーンの つぎの せりふは まえの おわり + gap", () => {
  const { lines } = layoutTimeline([line("a", 0), line("b", 0)], { a: { duration: 2, hash: "" }, b: { duration: 1, hash: "" } }, opts);
  // a: 20〜80、b: 80 + 30 = 110
  assert.equal(lines[1].at, 110);
});

test("layoutTimeline: シーンの ながさは さいごの せりふの おわり + tail + transition", () => {
  const { durations } = layoutTimeline([line("a", 0), line("b", 0)], { a: { duration: 2, hash: "" }, b: { duration: 1, hash: "" } }, opts);
  // b: 110〜140 → 140 + 40 + 20
  assert.deepEqual(durations, [200]);
});

test("layoutTimeline: シーンごとの extra で せりふの まえに まを あけられる", () => {
  const { lines } = layoutTimeline(
    [line("a", 0), line("b", 0)],
    { a: { duration: 1, hash: "" }, b: { duration: 1, hash: "" } },
    { ...opts, extra: { b: 45 } },
  );
  assert.equal(lines[1].at, 20 + 30 + 30 + 45);
});

test("layoutTimeline: おんせいが ない せりふが あると エラー", () => {
  assert.throws(() => layoutTimeline([line("x", 0)], {}, opts), /x/);
});
