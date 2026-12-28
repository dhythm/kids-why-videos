import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CALL, CAPTIONS, FULL_TITLE, SIDES } from "../captions.ts";
import { splatPath } from "./splat.ts";
import narration from "../narration.json" with { type: "json" };

const said = (id: string) => narration.find((l) => l.id === id)!.text.replace(/[、。\s]/g, "");

test("タイトルは せりふ・ファイルの なまえと おなじ", () => {
  assert.equal(said("c01"), FULL_TITLE.replace(/\s/g, ""));
  assert.ok(readFileSync("package.json", "utf8").includes(`out/${FULL_TITLE}.mp4`));
});

test("がめんの ことばは その せりふに でてくる", () => {
  for (const c of CAPTIONS) {
    const head = c.text.replace(/[ー！\s]/g, "");
    assert.ok(said(c.line).replace(/[ー！]/g, "").includes(head), c.text);
  }
  assert.equal(SIDES.join(""), said("d02"));
  assert.ok(narration.some((l) => l.id === CALL.line));
});

test("splatPath: おなじ たねなら いつも おなじ かたち", () => {
  assert.equal(splatPath(0, 0, 10, 3), splatPath(0, 0, 10, 3));
  assert.notEqual(splatPath(0, 0, 10, 3), splatPath(0, 0, 10, 4));
});
