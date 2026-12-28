import type { CaptionAt } from "./lib/caption.ts";

export type Caption = CaptionAt & { text: string; x: number; y: number; size: number; colors: string[]; tilt?: number };
const CANDY = ["#e8483f", "#f08a24", "#3f9a57", "#3b7fd0", "#c65a9e"];
const GREEN = ["#3f9a57", "#6aa83a"];
const STRAW = ["#d08a1e", "#b5762a"];

/** がめんに だす ことば（よめる 子には もじ、よめない 子には かざり） */
export const CAPTIONS: Caption[] = [
  { line: "c01", after: 1.5, hold: 0.4, text: "としがみさま", x: 960, y: 150, size: 160, colors: ["#3b7fd0", "#3f9a57"] },
  { line: "d01", after: 0.1, hold: 0.2, text: "どこかなあ？", x: 960, y: 145, size: 150, colors: ["#4f8fc8", "#6a78c8"], tilt: -3 },
  { line: "e01", after: 0, hold: 0.35, text: "ここだよー！", x: 960, y: 150, size: 185, colors: CANDY },
  { line: "e02", after: 2.4, hold: 0.2, text: "めじるし", x: 960, y: 150, size: 170, colors: ["#e8483f", "#f08a24"] },
  { line: "e03", after: 0.1, hold: 0.6, text: "みーつけた！", x: 960, y: 150, size: 170, colors: ["#3b7fd0", "#3f9a57"], tilt: -3 },
  { line: "f01", after: 0.4, hold: 0.3, text: "まつ", x: 1480, y: 190, size: 200, colors: GREEN },
  { line: "f02", after: 0.1, hold: 0.7, text: "たけ", x: 440, y: 190, size: 200, colors: GREEN },
  { line: "g02", after: 0.3, hold: 0.4, text: "いねの わら", x: 960, y: 140, size: 160, colors: STRAW },
  { line: "g03", after: 0, hold: 0.7, text: "ねじねじ ねじねじ", x: 960, y: 140, size: 145, colors: STRAW, tilt: -2 },
  { line: "h01", after: 1.7, hold: 0.5, text: "かみさまの ばしょ", x: 960, y: 960, size: 140, colors: ["#e8483f", "#d0652a"] },
  { line: "i01", after: 0.6, hold: 0.3, text: "しめかざり", x: 960, y: 940, size: 170, colors: ["#e8483f", "#f08a24"] },
  { line: "i03", after: 0, hold: 0.4, text: "ぽよーん！", x: 960, y: 940, size: 200, colors: CANDY, tilt: -4 },
  { line: "j02", after: 0.1, hold: 0.8, text: "いらっしゃい！", x: 960, y: 965, size: 170, colors: CANDY },
  { line: "k01", after: 0.5, hold: 0.2, text: "ここだよー！", x: 960, y: 140, size: 160, colors: ["#3f9a57", "#e8483f"] },
  { line: "k02", after: 0.8, hold: 0.4, text: "かみさまの ばしょだよ", x: 960, y: 930, size: 130, colors: ["#e8483f", "#d08a1e"] },
  { line: "l02", after: 0, hold: 1.5, text: "またねー！", x: 960, y: 150, size: 190, colors: CANDY },
];

export const TITLE = { line: "b01", rows: ["かどまつと しめなわって", "なあに？"], rowAfter: [0, 1.5] };
/** タイトル（書き出す ファイルの なまえと 一字一句 おなじ） */
export const FULL_TITLE = TITLE.rows.join(" ");
