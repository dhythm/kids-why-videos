import { test } from "node:test";
import assert from "node:assert/strict";
import { wordStarts } from "./words.ts";

test("wordStarts: しずかな ところの あとを ことばの はじまりに する", () => {
  assert.deepEqual(wordStarts([1, 1, 0, 0, 1, 0.5, 0, 0, 0, 1], 3, 1, 10), [0, 0.4, 0.9]);
});
test("wordStarts: かずが あわなければ おなじ ながさに わける", () => {
  assert.deepEqual(wordStarts([1, 1, 1, 1], 2, 1, 4), [0, 0.5]);
});
