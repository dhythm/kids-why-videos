import { test } from "node:test";
import assert from "node:assert/strict";
import { hitFrame, simulate, submergedFraction } from "./buoyancy.ts";

const pool = { surface: 400, floor: 1000 };

test("submergedFraction: みずの うえなら 0、ぜんぶ もぐれば 1、はんぶんなら 0.5", () => {
  assert.equal(submergedFraction(100, 200, 400), 0);
  assert.equal(submergedFraction(400, 200, 400), 0.5);
  assert.equal(submergedFraction(700, 200, 400), 1);
});

test("simulate: みずより かるい ものは うかんで、おもさの ぶんだけ しずんだ ところで とまる", () => {
  const ys = simulate({ h: 200, density: 0.8, y0: 100 }, pool, 600);
  const last = ys[ys.length - 1];
  assert.ok(Math.abs(submergedFraction(last, 200, pool.surface) - 0.8) < 0.02);
  // さいごは ほとんど うごかない
  assert.ok(Math.abs(last - ys[ys.length - 2]) < 0.05);
});

test("simulate: みずより おもい ものは そこまで しずんで とまる", () => {
  const ys = simulate({ h: 200, density: 1.4, y0: 100 }, pool, 600);
  assert.ok(Math.abs(ys[ys.length - 1] - (pool.floor - 100)) < 0.5);
});

test("simulate: おもい ものほど はやく しずむ", () => {
  const heavy = simulate({ h: 200, density: 2.4, y0: 100 }, pool, 600);
  const light = simulate({ h: 200, density: 1.2, y0: 100 }, pool, 600);
  const floorY = pool.floor - 100;
  const arrive = (ys: number[]) => ys.findIndex((y) => y >= floorY - 1);
  assert.ok(arrive(heavy) < arrive(light));
});

test("simulate: みずと おなじ おもさの ものは、みずの なかで うきも しずみも しない", () => {
  const ys = simulate({ h: 200, density: 1, y0: 700 }, pool, 300);
  assert.ok(ys.every((y) => Math.abs(y - 700) < 1e-9));
});

test("simulate: みずの そこから はなすと、かるい ものは うかびあがる", () => {
  const ys = simulate({ h: 200, density: 0.9, y0: 880 }, pool, 600);
  assert.ok(ys[ys.length - 1] < 520);
});

test("simulate: release の まえは うごかない", () => {
  const ys = simulate({ h: 200, density: 2, y0: 100, release: 50 }, pool, 100);
  assert.equal(ys[0], 100);
  assert.equal(ys[50], 100);
  assert.ok(ys[60] > 100);
});

test("simulate: そこや みずの うえを つきぬけない", () => {
  const ys = simulate({ h: 200, density: 3, y0: -300 }, pool, 600);
  assert.ok(ys.every((y) => y <= pool.floor - 100 + 1e-9));
});

test("hitFrame: みずに はいる しゅんかんの フレーム", () => {
  const ys = simulate({ h: 200, density: 2, y0: 100, release: 10 }, pool, 200);
  const f = hitFrame(ys, 200, pool.surface);
  assert.ok(f > 10);
  assert.ok(ys[f] + 100 >= pool.surface);
  assert.ok(ys[f - 1] + 100 < pool.surface);
});

test("hitFrame: はじめから みずの なかなら 0、はいらなければ -1", () => {
  assert.equal(hitFrame([700, 700], 200, 400), 0);
  assert.equal(hitFrame([100, 100], 200, 400), -1);
});
