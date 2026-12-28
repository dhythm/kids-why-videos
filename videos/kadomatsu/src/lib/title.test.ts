import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CAPTIONS, FULL_TITLE } from "../captions.ts";
import narration from "../narration.json" with { type: "json" };

const plain = (s: string) => s.replace(/[、。「」ー！？\s]/g, "");
const said = (id: string) => plain(narration.find((l) => l.id === id)!.text);

test("タイトルは せりふ・ファイルの なまえと おなじ", () => {
  assert.equal(said("b01"), plain(FULL_TITLE));
  assert.ok(readFileSync("package.json", "utf8").includes(`out/${FULL_TITLE}.mp4`));
});

test("がめんの ことばは その せりふに でてくる", () => {
  // d01 だけは せりふの「どこに…かなあ？」を みじかく した もの
  for (const c of CAPTIONS.filter((x) => x.line !== "d01")) assert.ok(said(c.line).includes(plain(c.text)), c.text);
});
