import { test } from "node:test";
import assert from "node:assert/strict";
import { crawlLift, flapAngle, shedSegment, spread, unfoldPoint } from "./henshin.ts";

test("crawlLift: からだの なみは 0〜1。うしろから まえへ すすむ", () => {
  for (let i = 0; i < 12; i++) for (const p of [0, 0.3, 0.9, 4.2]) assert.ok(crawlLift(i / 11, p) >= 0 && crawlLift(i / 11, p) <= 1);
  const top = (p: number) => Array.from({ length: 101 }, (_, i) => crawlLift(i / 100, p)).reduce((b, v, i, a) => (v > a[b] ? i : b), 0);
  assert.ok(top(0.6) > top(0.4)); // 1 が あたま
});

test("shedSegment: かわは あたまから おしりへ。ぬぐまえは そのまま、ぬいだ あとは おしりに たまる", () => {
  for (const u of [0, 0.4, 1]) assert.deepEqual(shedSegment(u, 0), { u, squash: 1 });
  const done = [0, 0.3, 0.7, 1].map((u) => shedSegment(u, 1));
  for (const d of done) assert.ok(d.u > 0.93 && d.u <= 1);
  const mid = shedSegment(0.2, 0.5);
  assert.ok(mid.u >= 0.5 && mid.squash < 0.6);
  assert.deepEqual(shedSegment(0.9, 0.5), { u: 0.9, squash: 1 });
});

test("shedSegment: ふしの じゅんばんは いれかわらない", () => {
  for (const k of [0.2, 0.5, 0.8, 1]) {
    const us = Array.from({ length: 12 }, (_, i) => shedSegment(i / 11, k).u);
    us.forEach((u, i) => i && assert.ok(u >= us[i - 1] - 1e-9));
  }
});

test("unfoldPoint: ひろがると もとの かたち、はじめは ちいさくて しわしわ", () => {
  const p = unfoldPoint(0.8, 0.6, 1);
  assert.ok(Math.abs(p[0] - 0.8) < 1e-9 && Math.abs(p[1] - 0.6) < 1e-9 && Math.abs(p[2]) < 1e-9);
  const q = unfoldPoint(0.8, 0.6, 0);
  assert.ok(Math.hypot(q[0], q[1]) < 0.45);
  const z = Array.from({ length: 40 }, (_, i) => unfoldPoint(0.2 + i * 0.02, 0.5, 0)[2]);
  assert.ok(Math.max(...z) - Math.min(...z) > 0.03);
});

test("unfoldPoint: ねもとの ほうが さきに のびる。もどらない", () => {
  const rate = (x: number, k: number) => unfoldPoint(x, 0, k)[0] / x;
  assert.ok(rate(0.2, 0.4) > rate(1.1, 0.4));
  let last = 0;
  for (let k = 0; k <= 1.0001; k += 0.05) { const v = unfoldPoint(1, 0.3, k)[0]; assert.ok(v >= last - 1e-9); last = v; }
});

test("flapAngle: とじすぎず、ひらきすぎない", () => {
  for (let t = 0; t < 2; t += 0.01) { const a = flapAngle(t); assert.ok(a > 0.05 && a < 1.6); }
});

test("spread: てんは いつも おなじ ばしょ。だえんの なか", () => {
  assert.deepEqual(spread(20, 3), spread(20, 3));
  for (const [x, y, z] of spread(200, 1)) assert.ok(Math.hypot(x, y, z) <= 1 + 1e-9);
});
