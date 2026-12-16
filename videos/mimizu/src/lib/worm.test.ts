import { test } from "node:test";
import assert from "node:assert/strict";
import { crawlStep, rings, skinMoisture, wormBody } from "./worm.ts";

const near = (a: number, b: number, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} は ${b} に ちかい はず`);

const base = { segments: 20, gap: 20, radius: 30, squeeze: 0, phase: 0, wiggle: 0, wave: 0 };

test("wormBody: のびちぢみ しない ときは わっかが おなじ あいだで ならぶ", () => {
  const pts = wormBody(base);
  assert.equal(pts.length, 20);
  for (let i = 1; i < pts.length; i++) {
    near(Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y), 20);
  }
});

test("wormBody: あたま（さいご）は x = 0、しっぽは ひだり（マイナス）", () => {
  const pts = wormBody(base);
  near(pts[pts.length - 1].x, 0);
  assert.ok(pts[0].x < 0);
});

test("wormBody: ちぢんだ ところは ふとく、のびた ところは ほそい（かさは おなじ）", () => {
  const pts = wormBody({ ...base, squeeze: 0.4, phase: 1.3 });
  const mid = pts.slice(4, 16);
  const gaps = mid.map((p) => p.gap);
  const thin = mid[gaps.indexOf(Math.max(...gaps))];
  const fat = mid[gaps.indexOf(Math.min(...gaps))];
  assert.ok(fat.r > thin.r);
  // テーパーを のぞいた ふとさ² × あいだ は いつも おなじ
  for (const p of mid) {
    near((p.r / p.taper) ** 2 * p.gap, 30 * 30 * 20, 1e-3);
  }
});

test("wormBody: りょうはしは まんなかより ほそい", () => {
  const pts = wormBody(base);
  assert.ok(pts[0].r < pts[10].r);
  assert.ok(pts[19].r < pts[10].r);
});

test("wormBody: wiggle で くねくね（y が ずれる）", () => {
  const pts = wormBody({ ...base, wiggle: 30, wave: 0.5 });
  assert.ok(pts.some((p) => Math.abs(p.y) > 10));
});

test("crawlStep: ちぢめて のばす たびに まえへ すすみ、うしろには もどらない", () => {
  let prev = crawlStep(0, 60, 40);
  for (let f = 1; f < 240; f++) {
    const d = crawlStep(f, 60, 40);
    assert.ok(d >= prev - 1e-9);
    prev = d;
  }
  near(crawlStep(60, 60, 40), 40);
  near(crawlStep(180, 60, 40), 120);
});

test("rings: からだの わっかの かず（ふし）は segments − 1", () => {
  assert.equal(rings(wormBody(base)).length, 19);
});

test("skinMoisture: しめって いれば 1、かわくと へる、つちに もどると もとに もどる", () => {
  near(skinMoisture(0, 0), 1);
  assert.ok(skinMoisture(100, 0) < skinMoisture(30, 0));
  assert.ok(skinMoisture(1000, 0) >= 0);
  assert.ok(skinMoisture(100, 200) > skinMoisture(100, 0));
});
