import { test } from "node:test";
import assert from "node:assert/strict";
import {
  crackDepth,
  mortarFill,
  relativeHumidity,
  vaporCapacity,
  waterEscape,
} from "./dry.ts";

const near = (a: number, b: number, eps: number) =>
  assert.ok(Math.abs(a - b) < eps, `${a} は ${b} に ちかくない`);

test("vaporCapacity: くうき 1m³ が もてる みずの おもさ（g）", () => {
  near(vaporCapacity(0), 4.85, 0.1);
  near(vaporCapacity(5), 6.8, 0.1);
  near(vaporCapacity(20), 17.3, 0.2);
  near(vaporCapacity(30), 30.3, 0.4);
});

test("vaporCapacity: あたたかいほど たくさん もてる", () => {
  for (let t = -10; t < 35; t += 5) {
    assert.ok(vaporCapacity(t + 5) > vaporCapacity(t));
  }
});

test("relativeHumidity: そとの くうきを だんぼうで あたためると しつどが さがる", () => {
  // 5℃・しつど 70% の そとの くうき（みずの りょうは そのまま）を 20℃ に
  const water = vaporCapacity(5) * 0.7;
  near(relativeHumidity(water, 5), 0.7, 1e-9);
  const warmed = relativeHumidity(water, 20);
  assert.ok(warmed > 0.25 && warmed < 0.32, `${warmed}`);
});

test("relativeHumidity: 0..1 に まるめる", () => {
  assert.equal(relativeHumidity(100, 0), 1);
  assert.equal(relativeHumidity(-1, 20), 0);
});

test("mortarFill: あぶらが ぜんぶ あれば すきまは ぜんぶ ふさがる", () => {
  assert.deepEqual(mortarFill(5, 1), [1, 1, 1, 1, 1]);
  assert.deepEqual(mortarFill(5, 0), [0, 0, 0, 0, 0]);
  assert.deepEqual(mortarFill(0, 0.5), []);
});

test("mortarFill: あぶらが へるほど すきまが ふえる（もどらない）", () => {
  let prev = mortarFill(8, 1);
  for (let oil = 0.9; oil >= -0.0001; oil -= 0.1) {
    const cur = mortarFill(8, oil);
    cur.forEach((v, i) => {
      assert.ok(v >= 0 && v <= 1);
      assert.ok(v <= prev[i] + 1e-9);
    });
    prev = cur;
  }
  const half = mortarFill(8, 0.5);
  const filled = half.filter((v) => v === 1).length;
  const open = half.filter((v) => v === 0).length;
  assert.ok(filled > 0 && open > 0, "はんぶんの とき、ふさがった ところと あいた ところが ある");
});

test("waterEscape: かわいて いて、あぶらが すくないほど みずが にげる", () => {
  assert.equal(waterEscape(1, 0), 0);
  assert.equal(waterEscape(0, 0), 0);
  assert.ok(waterEscape(0, 1) > waterEscape(1, 1));
  assert.ok(waterEscape(0.5, 1) > waterEscape(0.5, 0.5));
  assert.ok(waterEscape(1, 1) > 0, "バリアが あっても すこしは にげる");
  assert.equal(waterEscape(0, 1), 1);
  assert.equal(waterEscape(-3, 9), 1);
});

test("crackDepth: うるおって いれば まげても われない", () => {
  assert.equal(crackDepth(1, 1), 0);
  assert.equal(crackDepth(0.7, 1), 0);
});

test("crackDepth: かわいて いて、ふかく まげるほど ふかく われる", () => {
  assert.equal(crackDepth(0, 0), 0);
  assert.equal(crackDepth(0, 1), 1);
  assert.ok(crackDepth(0.2, 1) > crackDepth(0.4, 1));
  assert.ok(crackDepth(0.2, 1) > crackDepth(0.2, 0.5));
  assert.equal(crackDepth(-1, 2), 1);
});
