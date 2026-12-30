import { test } from "node:test";
import assert from "node:assert/strict";
import { bounce, longPath, reachesBottom, scatterDir, type P3 } from "./hikari.ts";

const len = (p: P3) => Math.hypot(...p);
const N = Array.from({ length: 300 }, (_, i) => i);

test("bounce: つぶに あたる まで まっすぐ、あたったら むきを かえる", () => {
  const a: P3 = [-3, 3, 0], b: P3 = [0, 0, 0];
  assert.deepEqual(bounce(a, b, [1, 0, 0], 0, 4), a);
  assert.ok(len(bounce(a, b, [1, 0, 0], 1, 4)) < 1e-9);
  assert.deepEqual(bounce(a, b, [1, 0, 0], 1.5, 4), [2, 0, 0]);
});

test("scatterDir: ながさ 1 で、どの むきにも おなじ くらい ちらばる", () => {
  const sum = [0, 0, 0];
  for (const i of N) { const d = scatterDir(i); assert.ok(Math.abs(len(d) - 1) < 1e-9); d.forEach((v, k) => (sum[k] += v / N.length)); }
  assert.ok(len(sum as P3) < 0.08);
});

test("longPath: あか・オレンジは くもまで とどき、あおは とちゅうで きえる", () => {
  for (const i of N.slice(0, 60)) {
    const r = longPath(i, false, 0.999, -4, 4, 1.7);
    assert.ok(r.alive === 1 && Math.abs(r.p[0] - 4) < 0.05);
    assert.equal(longPath(i, true, 0.999, -4, 4, 1.7).alive, 0);
  }
});

test("reachesBottom: あつい くもほど、したまで とどく ひかりが すくない", () => {
  const n = (g: number) => N.filter((i) => reachesBottom(i, g)).length;
  assert.equal(n(0), N.length);
  assert.ok(n(0.5) < n(0) && n(1) < n(0.5) && n(1) < N.length * 0.15);
});
