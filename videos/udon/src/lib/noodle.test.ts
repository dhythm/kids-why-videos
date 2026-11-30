import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BOILED,
  BREAK_AT,
  GRAIN_MAX,
  grainSize,
  soakFront,
  soupLeft,
  linksFormed,
  pullStrand,
  springBack,
  swell,
} from "./noodle.ts";

const near = (a: number, b: number, eps = 1e-6) =>
  assert.ok(Math.abs(a - b) < eps, `${a} は ${b} に ちかい はず`);

test("pullStrand: ひっぱらないと もとの ながさ・ふとさ", () => {
  const s = pullStrand(0, 300, 40);
  near(s.length, 300);
  near(s.thickness, 40);
  assert.equal(s.broken, false);
});

test("pullStrand: のびると ほそく なる（かさは かわらない）", () => {
  const s = pullStrand(1, 300, 40);
  assert.ok(s.length > 300);
  near(s.length * s.thickness * s.thickness, 300 * 40 * 40, 1e-3);
});

test("pullStrand: BREAK_AT を こえると ぷつん", () => {
  assert.equal(pullStrand(BREAK_AT - 0.01, 300, 40).broken, false);
  assert.equal(pullStrand(BREAK_AT + 0.01, 300, 40).broken, true);
});

test("pullStrand: マイナスは 0 と おなじ", () => {
  near(pullStrand(-1, 300, 40).length, 300);
});

test("linksFormed: こねないと 0、ぜんぶ こねると ぜんぶ", () => {
  assert.equal(linksFormed(0, 20), 0);
  assert.equal(linksFormed(1, 20), 20);
});

test("linksFormed: こねるほど ふえる（へらない）", () => {
  let prev = 0;
  for (let k = 0; k <= 1; k += 0.05) {
    const n = linksFormed(k, 30);
    assert.ok(n >= prev);
    prev = n;
  }
});

test("linksFormed: はんぶん こねると はんぶん くらい", () => {
  assert.equal(linksFormed(0.5, 20), 10);
});

test("swell: さいしょは 1 ばい、じかんと ともに ふとる が 上限で とまる", () => {
  near(swell(0), 1);
  assert.ok(swell(5) > swell(2));
  assert.ok(swell(1000) <= 1.6 + 1e-9);
  near(swell(1000), 1.6, 1e-3);
});

test("swell: マイナスの じかんは 0 と おなじ", () => {
  near(swell(-3), 1);
});

test("springBack: はなした しゅんかんは 1、さいごは rest に おちつく", () => {
  near(springBack(0, 0.3), 1);
  near(springBack(200, 0.3), 0.3, 1e-3);
});

test("springBack: いちど rest より したに いって もどる（ぴょん）", () => {
  const vals = Array.from({ length: 60 }, (_, f) => springBack(f, 0.3));
  assert.ok(Math.min(...vals) < 0.3);
});

test("soakFront: ゆでる まえは 0、ゆでたては とちゅう、ずっと たつと まんなか（1）まで", () => {
  near(soakFront(0, 0), 0);
  assert.ok(soakFront(0, BOILED) > 0.3 && soakFront(0, BOILED) < 0.8);
  near(soakFront(1000, BOILED), 1, 1e-3);
});

test("soakFront: じかんが たつほど おくへ すすむ（もどらない）", () => {
  let prev = 0;
  for (let t = 0; t <= 30; t += 1) {
    const v = soakFront(t, BOILED);
    assert.ok(v >= prev);
    prev = v;
  }
});

test("soakFront: あついと はやく すすむ", () => {
  assert.ok(soakFront(3, BOILED, 2) > soakFront(3, BOILED, 1));
});

test("grainSize: つゆが とどいた つぶは ふくらみ、とどいて いない つぶは そのまま", () => {
  near(grainSize(0, 1), GRAIN_MAX); // そとがわ・ぜんぶ しみた
  near(grainSize(1, 0), 1); // まんなか・まだ
  assert.ok(grainSize(0.2, 0.6) > grainSize(0.9, 0.6));
});

test("grainSize: 1〜GRAIN_MAX の あいだ", () => {
  for (let d = 0; d <= 1; d += 0.1) {
    for (let fr = 0; fr <= 1; fr += 0.1) {
      const g = grainSize(d, fr);
      assert.ok(g >= 1 - 1e-9 && g <= GRAIN_MAX + 1e-9);
    }
  }
});

test("soupLeft: さいしょは 1、うどんが のむ ほど へるが、0 には ならない", () => {
  near(soupLeft(0), 1);
  assert.ok(soupLeft(10) < soupLeft(3));
  assert.ok(soupLeft(1000) > 0.2);
});
