import { test } from "node:test";
import assert from "node:assert/strict";
import { roofPoint } from "./roof.ts";

const o = { a: 3, b: 2, c: 1.5, h: 1.2, lift: 0.4 };

test("roofPoint: のきは したの はば、むねは うえの せん", () => {
  assert.deepEqual(roofPoint(o, 0, 1, 0), [0, 0, 2]);
  const top = roofPoint(o, 1, 1, 1);
  assert.ok(Math.abs(top[0] - 1.5) < 1e-9 && Math.abs(top[1] - 1.2) < 1e-9 && top[2] === 0);
});

test("roofPoint: のきの すみは うえへ そる", () => {
  assert.ok(Math.abs(roofPoint(o, 1, 1, 0)[1] - o.lift) < 1e-9);
  assert.ok(roofPoint(o, 0.5, 1, 0)[1] < o.lift * 0.2);
});

test("roofPoint: たかさは のきから むねへ ふえて、とちゅうは へこむ", () => {
  const y = [0, 0.25, 0.5, 0.75, 1].map((v) => roofPoint(o, 0, 1, v)[1]);
  assert.ok(y.every((q, i) => i === 0 || q > y[i - 1]));
  assert.ok(y[2] < o.h / 2);
});
