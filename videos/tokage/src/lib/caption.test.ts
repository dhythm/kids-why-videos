import beats from "../beats.json" with { type: "json" };
import { test } from "node:test";
import assert from "node:assert/strict";
import { captionTimes, letterPose, starPath } from "./caption.ts";
import { CAPTIONS } from "../captions.ts";
import timeline from "../timeline.json" with { type: "json" };

const cap = { from: 1, to: 3, stagger: 0.1 };

test("letterPose: でる まえと きえた あとは おおきさ 0", () => {
  assert.equal(letterPose(0.9, cap, 0).scale, 0);
  assert.equal(letterPose(3.5, cap, 0).scale, 0);
});

test("letterPose: 1もじずつ おくれて でて、とちゅうで すこし おおきく なり、1 に おちつく", () => {
  assert.ok(letterPose(1.05, cap, 0).scale > 0);
  assert.equal(letterPose(1.05, cap, 1).scale, 0);
  const max = Math.max(
    ...Array.from({ length: 40 }, (_, i) => letterPose(1 + i / 40, cap, 0).scale),
  );
  assert.ok(max > 1.05 && max < 1.4);
  assert.ok(Math.abs(letterPose(2.5, cap, 0).scale - 1) < 0.01);
});

test("captionTimes: せりふの じかんから だす。ない せりふは エラー", () => {
  const lines = [{ id: "x", start: 10, duration: 2 }];
  assert.deepEqual(captionTimes({ line: "x", after: 0.5, hold: 1 }, lines), {
    from: 10.5,
    to: 13,
  });
  assert.throws(() => captionTimes({ line: "y", after: 0, hold: 0 }, lines));
});

test("いまの 台本: 文字は その ばめんが おわる まえに きえる", () => {
  for (const c of CAPTIONS) {
    const { to } = captionTimes(c, timeline.lines);
    const line = timeline.lines.find((l) => l.id === c.line)!;
    const shot = timeline.shots.find((s) => s.id === line.shot)!;
    assert.ok(to + 0.3 <= shot.start + shot.duration + 1e-6, c.text);
  }
});

test("beats: あいずは せりふの ながさの なか。声を つくりなおしたら はかりなおす", () => {
  const len = (id: string) => timeline.lines.find((l) => l.id === id)!.duration;
  const all: [string, number[]][] = [
    ["c01", beats.titleRows], ["d01", [beats.wriggle]], ["e02", [beats.marks]], ["e03", [beats.squeeze]],
    ["f01", beats.grow], ["g01", [beats.precious]], ["h02", [beats.wave, beats.bye]],
  ];
  for (const [id, ts] of all) for (const t of ts) assert.ok(t > 0 && t < len(id), id);
});

test("starPath: とんがりが 5つの ほし（10てん）", () => {
  assert.equal(starPath(0, 0, 10).split("L").length, 10);
});
