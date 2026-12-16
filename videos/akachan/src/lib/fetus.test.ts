import { test } from "node:test";
import assert from "node:assert/strict";
import { babyShape, cellLayout, cordPoint, fingerGrow, heightCm, toLocal, wombPath } from "./fetus.ts";

test("heightCm: 週が すすむほど おおきく なり、うまれる ころは 50cm くらい", () => {
  for (let w = 4; w < 40; w++) {
    assert.ok(heightCm(w + 1) > heightCm(w), `week ${w}`);
  }
  assert.equal(heightCm(40), 50);
});

test("heightCm: いちごの ころ（11週）は 3〜6cm、バナナの ころ（20週）は 20〜28cm", () => {
  assert.ok(heightCm(11) >= 3 && heightCm(11) <= 6);
  assert.ok(heightCm(20) >= 20 && heightCm(20) <= 28);
});

test("babyShape: ちいさい うちは あたまが おおきく、だんだん からだと てあしが そだつ", () => {
  const a = babyShape(10);
  const b = babyShape(40);
  assert.ok(a.body < b.body);
  assert.ok(a.limb < b.limb);
  assert.deepEqual(babyShape(50), b);
});

test("cellLayout: わかれる たびに 2ばい に ふえ、つぶは ちいさく なる（ぜんたいは はみださない）", () => {
  for (const [n, count] of [[0, 1], [1, 2], [2, 4], [3, 8], [4, 16]]) {
    const cells = cellLayout(n, 100);
    assert.equal(cells.length, count);
    for (const c of cells) {
      assert.ok(Math.hypot(c.x, c.y) + c.r <= 125, `n=${n}`);
    }
  }
  assert.ok(cellLayout(3, 100)[0].r < cellLayout(1, 100)[0].r);
});

test("fingerGrow: ゆびは じゅんばんに のびて、さいごは ぜんぶ 1", () => {
  const starts = [0, 10, 20, 30, 40];
  assert.deepEqual(fingerGrow(0, starts, 10), [0, 0, 0, 0, 0]);
  assert.deepEqual(fingerGrow(25, starts, 10), [1, 1, 0.5, 0, 0]);
  assert.deepEqual(fingerGrow(99, starts, 10), [1, 1, 1, 1, 1]);
});

test("toLocal: まわって いる あかちゃんの なかの 座標に なおす", () => {
  const p = toLocal({ x: 100, y: 200 }, { x: 100, y: 100, rotate: 90, s: 2 });
  assert.ok(Math.abs(p.x - 50) < 1e-9);
  assert.ok(Math.abs(p.y) < 1e-9);
});

test("cordPoint: へその おの はしは たいばんと おへそ", () => {
  const from = { x: 0, y: 0 };
  const to = { x: 300, y: 100 };
  for (const [k, end] of [[0, from], [1, to]] as const) {
    const p = cordPoint(k, from, to);
    assert.ok(Math.hypot(p.x - end.x, p.y - end.y) < 1e-6, `k=${k}`);
  }
});

test("wombPath: ふだんは さゆう たいしょう、bump の ときだけ みぎが ふくらむ", () => {
  const xs = (d: string) => [...d.matchAll(/[ML] (-?[\d.]+) /g)].map((m) => Number(m[1]));
  const calm = xs(wombPath(540, 420, 0));
  assert.equal(Math.max(...calm), 540);
  assert.equal(Math.min(...calm), -540);
  const kicked = xs(wombPath(540, 420, 70));
  assert.ok(Math.max(...kicked) > 570);
  assert.equal(Math.min(...kicked), -540);
});
