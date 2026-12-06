import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BIG_STONE,
  CUP_WATER,
  HOME_TUB,
  KID,
  SMALL_STONE,
  SUMO,
  getOut,
  KID_KG,
  levelY,
  soak,
  SUMO_KG,
  timesBigger,
} from "./bath.ts";

const tub = { water: 6, capacity: 9 }; // ふちまで あと 3

test("soak: からだが はいった ぶんだけ おゆが あがる（あふれない とき）", () => {
  assert.deepEqual(soak(tub, 1), { level: 7, spilled: 0 });
});

test("soak: なにも はいらなければ そのまま", () => {
  assert.deepEqual(soak(tub, 0), { level: 6, spilled: 0 });
});

test("soak: ふちを こえた ぶんは あふれる。おゆは ふちまで", () => {
  assert.deepEqual(soak(tub, 9), { level: 9, spilled: 6 });
});

test("soak: ちょうど ふちまでなら あふれない", () => {
  assert.deepEqual(soak(tub, 3), { level: 9, spilled: 0 });
});

test("getOut: あふれなければ、でると もとの たかさに もどる", () => {
  assert.deepEqual(getOut(tub, 1), { water: 6, capacity: 9 });
});

test("getOut: あふれた おゆは もどって こない（でると まえより ひくい）", () => {
  assert.deepEqual(getOut(tub, 9), { water: 0, capacity: 9 });
  assert.deepEqual(getOut(tub, 4), { water: 5, capacity: 9 });
});

test("soak: マイナスの おおきさは エラー", () => {
  assert.throws(() => soak(tub, -1), /おおきさ/);
});

test("timesBigger: おなじ くらいの おもさの わりあい なら、おおきさも おなじ わりあい", () => {
  assert.equal(timesBigger(160, 20), 8);
  assert.equal(timesBigger(100, 30), 3); // 3.33… → 3
});

test("timesBigger: 0 や マイナスは エラー", () => {
  assert.throws(() => timesBigger(160, 0), /おもさ/);
});

test("いまの かず: おすもうさんは こども 9にんぶん くらい", () => {
  assert.equal(timesBigger(SUMO_KG, KID_KG), 9);
});

test("levelY: おゆの かさを えの たかさ（y）に する。そこが bottom、ふちが top", () => {
  assert.equal(levelY(0, 9, 900, 600), 900);
  assert.equal(levelY(9, 9, 900, 600), 600);
  assert.equal(levelY(3, 9, 900, 600), 800);
});

test("おうちの おふろ: こどもが はいっても あふれない、おすもうさんが はいると あふれる", () => {
  assert.equal(soak(HOME_TUB, KID).spilled, 0);
  assert.ok(soak(HOME_TUB, SUMO).spilled > 0);
});

test("コップ: ちいさい いしは あふれない、おおきい いしは あふれる", () => {
  assert.equal(soak(CUP_WATER, SMALL_STONE).spilled, 0);
  assert.ok(soak(CUP_WATER, BIG_STONE).spilled > 0);
});
