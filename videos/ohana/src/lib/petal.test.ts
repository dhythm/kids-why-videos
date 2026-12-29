import { test } from "node:test";
import assert from "node:assert/strict";
import { mixCurve, PETAL, petalSpine, SEPAL, stemPoints } from "./petal.ts";

test("petalSpine: ながさは len。まがらなければ まっすぐ", () => {
  const p = petalSpine({ r0: 0.2, z0: 0, len: 0.4, phi: 0, curl: 0 }, 8);
  assert.ok(Math.abs(p[8].r - 0.6) < 1e-9 && Math.abs(p[8].z) < 1e-9);
});
test("つぼみ: がくの さきは まえで とじ、はなびらは がくの なかに おさまる", () => {
  const s = petalSpine(SEPAL[0], 24), p = petalSpine(PETAL[0], 24);
  assert.ok(Math.abs(s[24].r) < 0.12 && s[24].z > 0.3);
  assert.ok(Math.max(...p.map((q) => q.r)) < Math.max(...s.map((q) => q.r)));
  assert.ok(Math.max(...p.map((q) => q.z)) < Math.max(...s.map((q) => q.z)));
});
test("さくと、はなびらの さきは だんだん そとへ ひろがる", () => {
  const tip = [0, 0.25, 0.5, 0.75, 1].map((k) => petalSpine(mixCurve(PETAL[0], PETAL[1], k), 24)[24].r);
  for (let i = 1; i < tip.length; i++) assert.ok(tip[i] > tip[i - 1]);
  assert.ok(tip[4] > 0.6);
});
test("stemPoints: ながさは h、bend で さきが よこへ たおれる", () => {
  assert.ok(Math.abs(stemPoints(1.5, 0, 0)[14].y - 1.5) < 0.01);
  const b = stemPoints(1.5, 2, 0)[14];
  assert.ok(b.x > 0.5 && b.y < 1.3 && Math.abs(b.a - 2) < 1e-9);
});
