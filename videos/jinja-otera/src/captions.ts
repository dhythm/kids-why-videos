import type { CaptionAt } from "./lib/caption.ts";

export type Caption = CaptionAt & { text: string; x: number; y: number; size: number; colors: string[]; tilt?: number };
const CANDY = ["#e8483f", "#f08a24", "#3f9a57", "#3b7fd0", "#c65a9e"];
/** じんじゃの いろ・おてらの いろ（さいごまで おなじに する） */
const JINJA = ["#e8483f", "#f0782c"];
const OTERA = ["#3b63b8", "#7a5bb8"];

/** がめんに だす ことば（よめる 子には もじ、よめない 子には かざり） */
export const CAPTIONS: Caption[] = [
  { line: "c01", after: 0.9, hold: 0.2, text: "じんじゃ", x: 960, y: 140, size: 190, colors: JINJA },
  { line: "c02", after: 0, hold: 0.4, text: "とりい", x: 960, y: 130, size: 180, colors: JINJA },
  { line: "d01", after: 0.7, hold: 0, text: "かみさま", x: 960, y: 970, size: 170, colors: JINJA },
  { line: "e01", after: 0.95, hold: 0.3, text: "ぺこり ぺこり", x: 960, y: 140, size: 165, colors: JINJA },
  { line: "e02", after: 0, hold: 0.6, text: "ぱん ぱん！", x: 960, y: 140, size: 195, colors: CANDY, tilt: -3 },
  { line: "e03", after: 1.8, hold: 0.8, text: "ぺこり", x: 960, y: 140, size: 180, colors: JINJA },
  { line: "f01", after: 0.6, hold: 0.2, text: "おてら", x: 960, y: 140, size: 195, colors: OTERA },
  { line: "f02", after: 1.0, hold: 0.7, text: "さんもん", x: 960, y: 125, size: 180, colors: OTERA },
  { line: "g01", after: 1.2, hold: 0.3, text: "ほとけさま", x: 960, y: 960, size: 170, colors: OTERA },
  { line: "h02", after: 1.7, hold: 0.2, text: "しずかに", x: 960, y: 145, size: 170, colors: OTERA },
  { line: "h03", after: 2.3, hold: 1.0, text: "ぺこり", x: 960, y: 145, size: 180, colors: OTERA },
  { line: "i01", after: 0, hold: 0.9, text: "ゴーン！", x: 960, y: 940, size: 220, colors: ["#f0b429", "#f08a24"], tilt: -4 },
  { line: "i02", after: 4.7, hold: 0.8, text: "じょやの かね", x: 960, y: 975, size: 150, colors: ["#f0b429", "#f08a24"] },
  { line: "j02", after: 0, hold: 0.9, text: "じんじゃ！", x: 960, y: 140, size: 200, colors: JINJA },
  { line: "j04", after: 0, hold: 0.8, text: "おてら！", x: 960, y: 140, size: 205, colors: OTERA },
  { line: "k01", after: 0.1, hold: -3.35, text: "じんじゃ", x: 960, y: 140, size: 180, colors: JINJA },
  { line: "k01", after: 2.9, hold: 0.1, text: "おてら", x: 960, y: 140, size: 185, colors: OTERA },
  { line: "k02", after: 0.8, hold: 0.4, text: "ありがとう", x: 960, y: 140, size: 180, colors: CANDY },
  { line: "l02", after: 0, hold: 1.5, text: "またねー！", x: 960, y: 145, size: 190, colors: CANDY },
];

export const TITLE = { line: "b01", rows: ["じんじゃと おてらは", "なにが ちがうの？"], rowAfter: [0, 1.6] };
/** タイトル（書き出す ファイルの なまえと 一字一句 おなじ） */
export const FULL_TITLE = TITLE.rows.join(" ");
