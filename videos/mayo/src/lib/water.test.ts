import { test } from "node:test";
import assert from "node:assert/strict";
import { ripple, surfaceArea, surfaceY } from "./water.ts";

const splash = { x: 500, frame: 100, amp: 30 };

test("ripple: ぽちゃんの まえは なみが ない", () => {
  assert.equal(ripple(500, 99, splash), 0);
});

test("ripple: なみは ひろがる。まだ とどいて いない とおくは しずか", () => {
  assert.equal(ripple(1500, 105, splash), 0);
  const later = [...Array(60)].map((_, i) =>
    Math.abs(ripple(1500, 180 + i, splash)),
  );
  assert.ok(Math.max(...later) > 0);
});

test("ripple: じかんが たつと おさまる", () => {
  const peak = (from: number) =>
    Math.max(
      ...[...Array(40)].map((_, i) => Math.abs(ripple(520, from + i, splash))),
    );
  assert.ok(peak(100) > peak(200));
  assert.ok(peak(500) < 0.5);
});

test("ripple: ぽちゃんの おおきさより おおきく ならない", () => {
  for (let f = 100; f < 300; f++) {
    assert.ok(Math.abs(ripple(480, f, splash)) <= 30);
  }
});

test("surfaceY: なみが なくても ゆるやかに ゆれる（base の ちかく）", () => {
  const y = surfaceY(300, 10, 400, []);
  assert.ok(Math.abs(y - 400) <= 8);
});

test("surfaceArea: すいめんから そこまでを とじた パス", () => {
  const d = surfaceArea(0, 100, 400, 900, 0, [], 50);
  assert.ok(d.startsWith("M 0 "));
  assert.ok(d.includes("L 100 900 L 0 900 Z"));
});
