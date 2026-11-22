import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BOOGER,
  boogerColor,
  boogerCount,
  boogerScale,
  catcher,
  MUCUS,
  travel,
} from "./booger.ts";

test("catcher: おおきな ゴミは はなげ、ちいさな ゴミは ネバネバが つかまえる", () => {
  assert.equal(catcher(1), "hair");
  assert.equal(catcher(0.5), "hair");
  assert.equal(catcher(0.49), "mucus");
  assert.equal(catcher(0), "mucus");
});

test("travel: つかまる ところまで すすんで、そこで とまる", () => {
  assert.equal(travel(0, 0.4), 0);
  assert.equal(travel(0.2, 0.4), 0.2);
  assert.equal(travel(0.4, 0.4), 0.4);
  assert.equal(travel(0.9, 0.4), 0.4);
});

test("travel: はんいの そとは まるめる", () => {
  assert.equal(travel(-1, 0.4), 0);
  assert.equal(travel(5, 2), 1);
  assert.equal(travel(0.5, -1), 0);
});

test("boogerColor: ネバネバの いろ → かわいた はなくその いろ", () => {
  assert.equal(boogerColor(0), MUCUS);
  assert.equal(boogerColor(1), BOOGER);
  assert.equal(boogerColor(-3), MUCUS);
  assert.equal(boogerColor(7), BOOGER);
});

test("boogerScale: かわくほど ちぢむ（なくなりは しない）", () => {
  assert.equal(boogerScale(0), 1);
  assert.ok(boogerScale(0.5) < 1);
  assert.ok(boogerScale(1) < boogerScale(0.5));
  assert.ok(boogerScale(1) > 0.5);
  assert.equal(boogerScale(9), boogerScale(1));
  assert.equal(boogerScale(-9), 1);
});

test("boogerCount: ゴミが なければ できない", () => {
  assert.equal(boogerCount(0, 0, 6), 0);
  assert.equal(boogerCount(0, 1, 6), 0);
});

test("boogerCount: ゴミが おおいほど、くうきが かわくほど ふえる", () => {
  assert.equal(boogerCount(1, 1, 6), 6);
  assert.ok(boogerCount(1, 0, 6) < boogerCount(1, 1, 6));
  assert.ok(boogerCount(0.4, 0.5, 6) < boogerCount(1, 0.5, 6));
  assert.ok(boogerCount(1, 0, 6) > 0);
});

test("boogerCount: はんいの そとは まるめる", () => {
  assert.equal(boogerCount(9, 9, 4), 4);
  assert.equal(boogerCount(-1, -1, 4), 0);
});
