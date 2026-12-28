import { test } from "node:test";
import assert from "node:assert/strict";
import { strandPoints } from "./rope.ts";

const o = { len: 2, turns: 3, r0: 0.1, r1: 0.1, sag: 0, strands: 3 };

test("strandPoints: はしから はしまで、しんから おなじ きょりに ある", () => {
  const p = strandPoints(0, o, 48);
  assert.equal(p.length, 49);
  assert.ok(Math.abs(p[0][0] + 1) < 1e-9 && Math.abs(p[48][0] - 1) < 1e-9);
  const d = p.map(([, y, z]) => Math.hypot(y, z));
  assert.ok(Math.max(...d) - Math.min(...d) < 1e-9 && d[0] > 0);
});

test("strandPoints: 3ぼんは 120どずつ ずれる", () => {
  const [a, b, c] = [0, 1, 2].map((i) => strandPoints(i, o, 10)[4]);
  assert.ok(Math.abs(a[1] + b[1] + c[1]) < 1e-9 && Math.abs(a[2] + b[2] + c[2]) < 1e-9);
});

test("strandPoints: ひだりまきに ねじる（すすむ むきに みて はんとけいまわりの ぎゃく）", () => {
  const p = strandPoints(0, o, 48);
  for (let i = 0; i < 48; i++) assert.ok(p[i][1] * p[i + 1][2] - p[i][2] * p[i + 1][1] < 0);
});

test("strandPoints: turns 0 なら まっすぐ。ふとさは r0 から r1 へ、まんなかは sag だけ さがる", () => {
  const s = strandPoints(1, { ...o, turns: 0 }, 6);
  assert.ok(s.every((q) => Math.abs(q[1] - s[0][1]) < 1e-9 && Math.abs(q[2] - s[0][2]) < 1e-9));
  const g = strandPoints(0, { ...o, turns: 0, r0: 0.05, r1: 0.2 }, 6);
  assert.ok(Math.hypot(g[6][1], g[6][2]) > 3 * Math.hypot(g[0][1], g[0][2]));
  const mid = [0, 1, 2].map((i) => strandPoints(i, { ...o, sag: 0.3 }, 10)[5][1]).reduce((x, y) => x + y) / 3;
  assert.ok(Math.abs(mid + 0.3) < 1e-9);
});
