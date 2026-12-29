import { test } from "node:test";
import assert from "node:assert/strict";
import { findOverlaps } from "./cues.ts";
import timeline from "../timeline.json" with { type: "json" };
import narration from "../narration.json" with { type: "json" };
import manifest from "../voiceover-manifest.json" with { type: "json" };

const cues = timeline.lines.map((l) => ({
  id: l.id,
  from: Math.round(l.start * timeline.fps),
  frames: Math.ceil(l.duration * timeline.fps),
}));

test("いまの 台本: せりふどうしが かさならない", () => {
  assert.deepEqual(findOverlaps(cues, 3), []);
});

test("いまの 台本: どの せりふにも おんせいが あり、タイムラインと おなじ じゅんばん", () => {
  assert.deepEqual(narration.filter((l) => !(l.id in manifest)), []);
  assert.deepEqual(
    timeline.lines.map((l) => [l.id, l.text]),
    narration.map((l) => [l.id, l.text]),
  );
});

test("いまの 台本: ばめんは すきまなく つながる", () => {
  let t = 0;
  for (const s of timeline.shots) {
    assert.ok(Math.abs(s.start - t) < 0.01, s.id);
    t = s.start + s.duration;
  }
  assert.ok(Math.abs(t - timeline.duration) < 0.01);
});
