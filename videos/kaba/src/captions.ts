import type { CaptionAt } from "./lib/caption.ts";

export type Caption = CaptionAt & { text: string; x: number; y: number; size: number; colors: string[]; tilt?: number };
const CANDY = ["#e8483f", "#f08a24", "#3f9a57", "#3b7fd0", "#c65a9e"];
const POOP = ["#9a6236", "#b5793f"];

/** がめんに だす ことば（よめる 子には もじ、よめない 子には かざり） */
export const CAPTIONS: Caption[] = [
  { line: "a02", after: 0.1, hold: 0.7, text: "ざばーっ！", x: 960, y: 165, size: 170, colors: ["#2f8fc4", "#3bb0c8"], tilt: -4 },
  { line: "b02", after: 0.1, hold: -0.4, text: "ぶるぶるぶるー！", x: 960, y: 150, size: 165, colors: POOP, tilt: -3 },
  { line: "d03", after: 0.4, hold: 0.6, text: "ぱたぱた", x: 700, y: 150, size: 160, colors: ["#e8564a", "#f08a24"] },
  { line: "e02", after: 0.1, hold: 0.3, text: "ぼくの ばしょだよー！", x: 960, y: 140, size: 140, colors: CANDY },
  { line: "f01", after: 2.2, hold: 0.2, text: "くん くん", x: 760, y: 200, size: 130, colors: ["#4f8fc8", "#6a78c8"], tilt: -5 },
  { line: "g02", after: 0, hold: 0.6, text: "ぶるぶるぶるぶるー！", x: 960, y: 145, size: 165, colors: POOP, tilt: -3 },
  { line: "j02", after: 0, hold: 0.5, text: "ぶるぶるー！", x: 470, y: 150, size: 125, colors: POOP, tilt: -3 },
  { line: "k02", after: 0, hold: 1.5, text: "またねー！", x: 960, y: 150, size: 190, colors: CANDY },
];

/** とおくの カバの こえ（せりふの おわりから after びょう あと） */
export const CALL = { line: "g01", after: 0.15, text: "ブオー！" };

/** みぎ・ひだり（d02 の なかの ばしょ） */
export const SIDES = ["みぎ", "ひだり", "みぎ", "ひだり"];

export const TITLE = { line: "c01", rows: ["カバは なんで しっぽを", "ふりながら うんちを するの？"], rowAfter: [0, 1.15] };
/** かたちの なかの もじの きれめ（タイトルは 台本と 一字一句 おなじ） */
export const FULL_TITLE = TITLE.rows.join(" ");
