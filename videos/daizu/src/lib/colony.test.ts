import { test } from "node:test";
import assert from "node:assert/strict";
import { colony } from "./colony.ts";

const TIMES = [1, 3, 4, 5];

test("わかれる たびに 2ばいに なる", () => {
  assert.deepEqual([0, 1.5, 3.5, 4.5, 9].map((t) => colony(t, TIMES).length), [1, 2, 4, 8, 16]);
});

test("わかれた しゅんかんは おやと おなじ ばしょに いる", () => {
  const before = colony(3 - 1e-6, TIMES), after = colony(3 + 1e-6, TIMES);
  for (const c of after) {
    assert.ok(before.some((p) => Math.hypot(p.x - c.x, p.z - c.z) < 0.01));
  }
});

test("ひろがったあとは かさならない", () => {
  const all = colony(20, TIMES);
  all.forEach((a, i) => all.slice(i + 1).forEach((b) => assert.ok(Math.hypot((a.x - b.x) / 1.1, (a.z - b.z) / 0.6) >= 1, `${a.x},${a.z} / ${b.x},${b.z}`)));
});

test("いつ よんでも おなじ", () => {
  assert.deepEqual(colony(4.3, TIMES), colony(4.3, TIMES));
});
