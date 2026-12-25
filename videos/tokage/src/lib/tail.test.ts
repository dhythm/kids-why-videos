import { test } from "node:test";
import assert from "node:assert/strict";
import { pop, rng, spurts } from "./motion.ts";
import { BREAK_AT, bodyRadius, NEW_LENGTH, newTailRadius, spine, TAIL_AT } from "./tail.ts";

test("からだ: ふとさは いつも プラスで、しっぽは さきほど ほそい", () => {
  for (let u = 0; u <= 1; u += 0.02) assert.ok(bodyRadius(u) > 0.01, String(u));
  for (let u = TAIL_AT + 0.02; u < 0.98; u += 0.02) assert.ok(bodyRadius(u) > bodyRadius(u + 0.02));
});

test("きれる ところは しっぽの とちゅう。あたらしい しっぽは まえより みじかい", () => {
  assert.ok(BREAK_AT > TAIL_AT && BREAK_AT < 1);
  assert.ok(NEW_LENGTH < 1);
});

test("あたらしい しっぽ: きれくちの ふとさから はじまり、さきは とじる", () => {
  assert.ok(Math.abs(newTailRadius(0, 1) - bodyRadius(BREAK_AT)) < 1e-9);
  assert.ok(newTailRadius(1, 1) < 0.01);
});

test("spine: うしろへ のびる。おなじ じこくなら おなじ かたち", () => {
  const o = { length: 1.75, amp: 0.1, phase: 2, tailAmp: 0.1, lift: 0.1, curl: 0 };
  assert.ok(spine(1, o)[0] < spine(0.5, o)[0]);
  assert.deepEqual(spine(0.7, o), spine(0.7, o));
});

test("spurts: 3かい のびて 1 に なる。pop と rng も きまった あたい", () => {
  assert.equal(spurts(0, [1, 2, 3]), 0);
  assert.ok(Math.abs(spurts(9, [1, 2, 3]) - 1) < 1e-9);
  assert.equal(pop(5, 1), 1);
  assert.equal(rng(3)(), rng(3)());
});
