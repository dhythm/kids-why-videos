import { test } from "node:test";
import assert from "node:assert/strict";
import { pile } from "./pile.ts";

test("まめの やまは うつわから はみださず、うえほど せまい", () => {
  const p = pile(40, 0.8, 0.16, 3);
  assert.equal(p.length, 40);
  for (const q of p) assert.ok(Math.hypot(q.x, q.z) <= 0.8, `${q.x},${q.z}`);
  const top = Math.max(...p.map((q) => q.y));
  const wide = (y: number) => Math.max(...p.filter((q) => Math.abs(q.y - y) < 1e-6).map((q) => Math.hypot(q.x, q.z)));
  assert.ok(top > 0);
  assert.ok(wide(top) < wide(0));
});

test("おなじ だんの まめは めりこまない", () => {
  const p = pile(40, 0.8, 0.16, 3);
  p.forEach((a, i) => p.slice(i + 1).forEach((b) => a.y !== b.y || assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 0.16 * 1.4)));
});

test("おなじ たねなら おなじ やま", () => {
  assert.deepEqual(pile(20, 0.6, 0.15, 7), pile(20, 0.6, 0.15, 7));
});
