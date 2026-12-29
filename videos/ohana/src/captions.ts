import type { CaptionAt } from "./lib/caption.ts";

export type Caption = CaptionAt & { text: string; x: number; y: number; size: number; colors: string[]; tilt?: number };
const CANDY = ["#e8483f", "#f08a24", "#3f9a57", "#3b7fd0", "#c65a9e"];
const GREEN = ["#3f9a57", "#6aa83a"];
const SUN = ["#f08a24", "#e8a010"];
const SOIL = ["#b5662a", "#8a5a3a"];

/** がめんに だす ことば（よめる 子には もじ、よめない 子には かざり） */
export const CAPTIONS: Caption[] = [
  { line: "a02", after: 0.7, hold: 0.7, text: "ひまわり", x: 960, y: 940, size: 180, colors: SUN },
  { line: "c01", after: 1.7, hold: -1.2, text: "たね", x: 1560, y: 660, size: 200, colors: SOIL },
  { line: "c02", after: 2.0, hold: 0.7, text: "ぽとん", x: 1400, y: 760, size: 190, colors: SOIL, tilt: -4 },
  { line: "c03", after: 0, hold: 0.8, text: "おおきく なあれ", x: 960, y: 960, size: 160, colors: CANDY },
  { line: "d01", after: 2.9, hold: 0.4, text: "ごくごく", x: 1420, y: 560, size: 180, colors: ["#3b7fd0", "#4fa6dc"], tilt: -3 },
  { line: "d02", after: 1.6, hold: -2.3, text: "にょきっ", x: 1400, y: 700, size: 180, colors: ["#d08a1e", "#e0a040"], tilt: 4 },
  { line: "d02", after: 4.1, hold: 0.6, text: "にょきにょきっ", x: 960, y: 930, size: 180, colors: GREEN, tilt: -3 },
  { line: "e01", after: 0, hold: -1.3, text: "ぽんっ！", x: 1500, y: 420, size: 210, colors: CANDY },
  { line: "e02", after: 1.4, hold: 0.7, text: "ふたば", x: 960, y: 160, size: 200, colors: GREEN },
  { line: "f01", after: 1.0, hold: 0.2, text: "まいにち", x: 960, y: 940, size: 170, colors: SUN },
  { line: "f02", after: 1.9, hold: 0.9, text: "ぐんぐん ぐんぐん", x: 960, y: 150, size: 165, colors: GREEN, tilt: -2 },
  { line: "g01", after: 4.7, hold: 0.6, text: "つぼみ", x: 960, y: 160, size: 200, colors: GREEN },
  { line: "g02", after: 2.45, hold: 1.0, text: "ぎゅーっ", x: 960, y: 960, size: 190, colors: SUN, tilt: -3 },
  { line: "h02", after: 0, hold: 1.1, text: "さいたよー！", x: 960, y: 945, size: 200, colors: CANDY },
  { line: "i02", after: 0, hold: 0.6, text: "まってー！", x: 960, y: 950, size: 200, colors: ["#e8483f", "#f08a24"], tilt: -3 },
  { line: "k01", after: 2.5, hold: 0.4, text: "ぬかないよ！", x: 960, y: 950, size: 180, colors: CANDY },
  { line: "l01", after: 0, hold: -2.2, text: "ありがとう", x: 960, y: 955, size: 170, colors: ["#8a62c8", "#c65a9e"] },
  { line: "l02", after: 0, hold: 1.0, text: "やったー！", x: 960, y: 955, size: 200, colors: CANDY },
  { line: "m01", after: 0, hold: 0.8, text: "たね", x: 335, y: 560, size: 130, colors: SOIL },
  { line: "m01", after: 1.65, hold: 0.8, text: "め", x: 735, y: 560, size: 150, colors: GREEN },
  { line: "m01", after: 3.1, hold: 0.8, text: "つぼみ", x: 1155, y: 290, size: 125, colors: GREEN },
  { line: "m01", after: 4.5, hold: 0.8, text: "おはな", x: 1590, y: 105, size: 130, colors: SUN },
  { line: "n02", after: 0, hold: 1.5, text: "またねー！", x: 960, y: 120, size: 180, colors: CANDY },
];

export const TITLE = { line: "b01", rows: ["おはなは", "どうやって さくの？"], rowAfter: [0, 1.0] };
/** タイトル（書き出す ファイルの なまえと 一字一句 おなじ） */
export const FULL_TITLE = TITLE.rows.join(" ");
