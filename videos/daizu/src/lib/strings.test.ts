import { test } from "node:test";
import assert from "node:assert/strict";
import { sagFor, threadPoints, threadWidth, type P3 } from "./strings.ts";

const A: P3 = [0, 1, 0], B: P3 = [1, 1, 0];

test("ぴんと はった いとは たるまない。ながいほど たるむ", () => {
  assert.equal(sagFor(100, 100), 0);
  assert.equal(sagFor(150, 100), 0);
  assert.ok(sagFor(100, 160) > sagFor(100, 120));
  assert.equal(sagFor(0, 80), 0);
});

test("のびると ほそく なるが、0には ならない", () => {
  assert.equal(threadWidth(0.5, 1, 0.02), 0.02);
  assert.ok(Math.abs(threadWidth(4, 1, 0.02) - 0.01) < 1e-9);
  assert.ok(threadWidth(1e9, 1, 0.02) > 0);
});

test("いとは りょうはしを とおり、まんなかが さがる", () => {
  const p = threadPoints(A, B, 1.3, 8);
  assert.equal(p.length, 9);
  assert.deepEqual(p[0], A);
  assert.deepEqual(p[8], B);
  assert.ok(Math.abs(p[4][1] - (1 - sagFor(1, 1.3))) < 1e-9);
});
