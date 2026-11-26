import { test } from "node:test";
import assert from "node:assert/strict";
import { cueAt } from "./script.ts";

const lines = [
  { id: "s01_a", at: 30 },
  { id: "s01_b", at: 150 },
];

test("cueAt: せりふの id から、シーンの なかで はなしはじめる フレームを かえす", () => {
  assert.equal(cueAt(lines, "s01_a"), 30);
  assert.equal(cueAt(lines, "s01_b"), 150);
});

test("cueAt: しらない id は エラー（うちまちがいに きづける ように）", () => {
  assert.throws(() => cueAt(lines, "s99_z"), /s99_z/);
});
