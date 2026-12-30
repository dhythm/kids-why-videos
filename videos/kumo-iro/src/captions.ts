import type { CaptionAt } from "./lib/caption.ts";

export type Caption = CaptionAt & { text: string; x: number; y: number; size: number; colors: string[]; tilt?: number };
const CANDY = ["#e8483f", "#f08a24", "#3f9a57", "#3b7fd0", "#c65a9e"];
const SKY = ["#3b7fd0", "#4fa3e0"];
const GRAY = ["#55606f", "#6f7b8c"];
const SUNSET = ["#e8483f", "#f08a24"];
const PINK = ["#e0568f", "#c65a9e"];

/** がめんに だす ことば（よめる 子には もじ、よめない 子には かざり） */
export const CAPTIONS: Caption[] = [
  { line: "a02", after: 0, hold: -2.45, text: "しろい くも！", x: 960, y: 135, size: 170, colors: SKY },
  { line: "a02", after: 0.8, hold: -1.2, text: "くろい くも！", x: 960, y: 135, size: 170, colors: GRAY },
  { line: "a02", after: 2.05, hold: 0.7, text: "ピンクの くも！", x: 960, y: 135, size: 170, colors: PINK },
  { line: "c02", after: 1.5, hold: -1.7, text: "みずや こおりの つぶ", x: 960, y: 145, size: 140, colors: SKY },
  { line: "c02", after: 3.2, hold: 0.9, text: "いーっぱい！", x: 960, y: 145, size: 180, colors: CANDY },
  { line: "d02", after: 1.2, hold: 0.9, text: "あっちへ ぴかっ！", x: 560, y: 150, size: 125, colors: SUNSET, tilt: -4 },
  { line: "d02", after: 2.95, hold: 0.9, text: "こっちへ ぴかっ！", x: 1350, y: 925, size: 125, colors: ["#3b7fd0", "#c65a9e"], tilt: -4 },
  { line: "e02", after: 1.5, hold: 0.9, text: "まっしろ！", x: 960, y: 145, size: 190, colors: SKY },
  { line: "f01", after: 1.5, hold: -1.3, text: "もくもく", x: 420, y: 160, size: 170, colors: SKY, tilt: -4 },
  { line: "f03", after: 0.6, hold: 0.5, text: "くろく なった！", x: 520, y: 165, size: 128, colors: GRAY },
  { line: "g02", after: 0.5, hold: 1.2, text: "うえは まっしろ！", x: 960, y: 140, size: 160, colors: SKY },
  { line: "h01", after: 2.75, hold: 0.8, text: "ザーザー", x: 400, y: 560, size: 170, colors: SKY, tilt: -6 },
  { line: "i01", after: 0.9, hold: -2.6, text: "ゆうがた", x: 960, y: 145, size: 180, colors: SUNSET },
  { line: "j02", after: 0, hold: 0.3, text: "あおい ひかり", x: 960, y: 960, size: 150, colors: ["#2f6fe0", "#5a5ae0"] },
  { line: "j03", after: 0, hold: 0.9, text: "あかや オレンジ", x: 960, y: 960, size: 150, colors: SUNSET },
  { line: "k01", after: 1.1, hold: 0.3, text: "オレンジいろ", x: 960, y: 140, size: 170, colors: SUNSET },
  { line: "k02", after: 1.4, hold: 1.0, text: "きれーい！", x: 960, y: 140, size: 180, colors: PINK },
  { line: "l01", after: 0, hold: 0.5, text: "しろ", x: 400, y: 165, size: 165, colors: SKY },
  { line: "l01", after: 0.7, hold: 0.5, text: "くろ", x: 960, y: 165, size: 165, colors: GRAY },
  { line: "l01", after: 1.75, hold: 0.5, text: "オレンジ", x: 1510, y: 165, size: 150, colors: SUNSET },
  { line: "l03", after: 0.7, hold: 0.9, text: "おなじ つぶつぶ！", x: 960, y: 145, size: 160, colors: CANDY },
  { line: "m02", after: 0, hold: 1.5, text: "またねー！", x: 960, y: 145, size: 190, colors: CANDY },
];

export const TITLE = { line: "b01", rows: ["おそらの くもは", "なんで いろが かわるの？"], rowAfter: [0, 1.0] };
/** タイトル（書き出す ファイルの なまえと 一字一句 おなじ） */
export const FULL_TITLE = TITLE.rows.join(" ");
