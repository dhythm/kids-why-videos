import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cycleStage,
  fallY,
  floats,
  loopPoint,
  mergeRadius,
  puddleLeft,
} from "./rain.ts";

test("mergeRadius: つぶが くっつくと おおきく なる（かさは たしざん）", () => {
  assert.equal(mergeRadius(10, 1), 10);
  assert.equal(mergeRadius(10, 8), 20);
  assert.ok(mergeRadius(10, 2) > 10);
  assert.ok(mergeRadius(10, 2) < 20);
});

test("mergeRadius: 1こ より すくない ときは もとの おおきさ", () => {
  assert.equal(mergeRadius(10, 0), 10);
  assert.equal(mergeRadius(10, -3), 10);
});

test("floats: ちいさい つぶは うく、おおきい つぶは おちる", () => {
  assert.equal(floats(5, 20), true);
  assert.equal(floats(19.9, 20), true);
  assert.equal(floats(20, 20), false);
  assert.equal(floats(40, 20), false);
});

test("fallY: だんだん はやく おちて、じめんで とまる", () => {
  assert.equal(fallY(0, 100, 900), 100);
  const a = fallY(10, 100, 900) - fallY(0, 100, 900);
  const b = fallY(20, 100, 900) - fallY(10, 100, 900);
  assert.ok(b > a);
  assert.equal(fallY(1000, 100, 900), 900);
});

test("fallY: おちはじめる まえは うごかない", () => {
  assert.equal(fallY(-5, 100, 900), 100);
});

test("puddleLeft: かわくほど みずたまりは ちいさく なる", () => {
  assert.equal(puddleLeft(0), 1);
  assert.equal(puddleLeft(0.25), 0.75);
  assert.equal(puddleLeft(1), 0);
  assert.equal(puddleLeft(-1), 1);
  assert.equal(puddleLeft(3), 0);
});

test("cycleStage: あめ → かわ → うみ → そら（くも）の じゅんで ぐるぐる まわる", () => {
  assert.equal(cycleStage(0), "rain");
  assert.equal(cycleStage(0.3), "river");
  assert.equal(cycleStage(0.6), "vapor");
  assert.equal(cycleStage(0.8), "cloud");
  assert.equal(cycleStage(1), "rain");
  assert.equal(cycleStage(1.3), "river");
  assert.equal(cycleStage(-0.2), "cloud");
});

const SQUARE = [
  { x: 0, y: 0 },
  { x: 10, y: 0 },
  { x: 10, y: 10 },
  { x: 0, y: 10 },
];

test("loopPoint: わっかの うえを すすむ", () => {
  assert.deepEqual(loopPoint(0, SQUARE), { x: 0, y: 0 });
  assert.deepEqual(loopPoint(0.125, SQUARE), { x: 5, y: 0 });
  assert.deepEqual(loopPoint(0.25, SQUARE), { x: 10, y: 0 });
  assert.deepEqual(loopPoint(0.875, SQUARE), { x: 0, y: 5 });
});

test("loopPoint: 1しゅう したら はじめに もどる", () => {
  assert.deepEqual(loopPoint(1, SQUARE), { x: 0, y: 0 });
  assert.deepEqual(loopPoint(1.25, SQUARE), { x: 10, y: 0 });
  assert.deepEqual(loopPoint(-0.25, SQUARE), { x: 0, y: 10 });
});

test("loopPoint: てんが ないと エラー", () => {
  assert.throws(() => loopPoint(0, []), /てん/);
});
