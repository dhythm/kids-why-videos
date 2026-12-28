import type { CaptionAt } from "./lib/caption.ts";

export type Caption = CaptionAt & { text: string; x: number; y: number; size: number; colors: string[]; tilt?: number };
const CANDY = ["#e8483f", "#f08a24", "#3f9a57", "#3b7fd0", "#c65a9e"];
const BEAN = ["#d08a1e", "#b5762a"];
const WATER = ["#3b7fd0", "#4fa3d8"];
const MINT = ["#2f9a78", "#5aa83a"];

/** がめんに だす ことば（よめる 子には もじ、よめない 子には かざり） */
export const CAPTIONS: Caption[] = [
  { line: "a01", after: 0, hold: -2.3, text: "だいず", x: 470, y: 960, size: 150, colors: BEAN },
  { line: "a01", after: 1.0, hold: 0.3, text: "なっとう", x: 1450, y: 960, size: 150, colors: ["#8a5228", "#a9682f"] },
  { line: "c01", after: 4.45, hold: 0.4, text: "ちゃぽん！", x: 960, y: 140, size: 170, colors: WATER, tilt: -3 },
  { line: "c02", after: 2.2, hold: 0.6, text: "ぷくーっ！", x: 960, y: 140, size: 190, colors: CANDY },
  { line: "d02", after: 0.1, hold: 0.5, text: "ほかほか", x: 960, y: 140, size: 170, colors: ["#e8483f", "#f08a24"] },
  { line: "e01", after: 1.7, hold: 0.3, text: "なっとうきん", x: 960, y: 140, size: 170, colors: MINT },
  { line: "f01", after: 1.6, hold: 1.2, text: "いちにち くらい", x: 960, y: 140, size: 150, colors: ["#e8483f", "#d0652a"] },
  { line: "g01", after: 0, hold: 0.2, text: "もぐもぐ", x: 960, y: 140, size: 180, colors: MINT },
  { line: "g03", after: 4.0, hold: 1.0, text: "いっぱい！", x: 960, y: 140, size: 190, colors: CANDY },
  { line: "h01", after: 2.4, hold: -2.5, text: "チョキチョキ", x: 960, y: 140, size: 165, colors: WATER, tilt: -2 },
  { line: "h01", after: 5.5, hold: 0.5, text: "うまみ", x: 960, y: 140, size: 200, colors: ["#e8941a", "#e8641f"] },
  { line: "h02", after: 0.9, hold: 1.2, text: "ネバネバ", x: 960, y: 140, size: 190, colors: ["#d08a1e", "#b5762a"] },
  { line: "i01", after: 1.5, hold: 0.3, text: "ひとやすみ", x: 960, y: 140, size: 165, colors: WATER },
  { line: "j01", after: 1.2, hold: 0.4, text: "ぱかっ！", x: 960, y: 140, size: 190, colors: CANDY },
  { line: "j02", after: 0.5, hold: 0.2, text: "のびーる！", x: 850, y: 140, size: 190, colors: ["#d08a1e", "#e8641f"] },
  { line: "j03", after: 0, hold: 1.0, text: "だいせいこう！", x: 830, y: 140, size: 170, colors: CANDY },
  { line: "l02", after: 0, hold: 1.5, text: "またねー！", x: 960, y: 140, size: 190, colors: CANDY },
];

export const TITLE = { line: "b01", rows: ["だいずは どうやって", "なっとうに なるの？"], rowAfter: [0, 1.4] };
/** タイトル（書き出す ファイルの なまえと 一字一句 おなじ） */
export const FULL_TITLE = TITLE.rows.join(" ");
