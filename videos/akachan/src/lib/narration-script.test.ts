import { test } from "node:test";
import assert from "node:assert/strict";
import { buildCues, findOverlaps } from "./cues.ts";
import { DURATIONS } from "./durations.ts";
import narration from "../narration.json" with { type: "json" };
import manifest from "../voiceover-manifest.json" with { type: "json" };

test("いまの 台本: せりふどうしが かさならない（6フレーム いじょう あける）", () => {
  const cues = buildCues(narration, manifest, DURATIONS, 20, 30);
  assert.deepEqual(findOverlaps(cues, 6), []);
});

test("いまの 台本: どの せりふにも おんせいが ある", () => {
  const missing = narration.filter((l) => !(l.id in manifest)).map((l) => l.id);
  assert.deepEqual(missing, []);
});
