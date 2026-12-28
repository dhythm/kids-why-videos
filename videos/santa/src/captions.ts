import type { CaptionAt } from "./lib/caption.ts";

export type Caption = CaptionAt & {
  text: string[];
  x: number;
  y: number;
  size: number;
  colors: string[];
  tilt?: number;
};

const CANDY = ["#e8483f", "#f08a24", "#3f9a57", "#3b7fd0", "#c65a9e"];

/** がめんに だす ことば（よめる 子には もじ、よめない 子には かざり） */
export const CAPTIONS: Caption[] = [
  { line: "c02", after: 1.0, hold: 0.4, text: ["フィンランド"], x: 960, y: 935, size: 170, colors: ["#2f6fc4"] },
  { line: "d02", after: 3.2, hold: 0.5, text: ["はっくしょーん！"], x: 400, y: 660, size: 94, colors: CANDY, tilt: -8 },
  { line: "e01", after: 2.9, hold: -0.05, text: ["オーロラ"], x: 960, y: 190, size: 180, colors: ["#2fa67c", "#3b8fd0", "#8a62c9", "#c65a9e"] },
  { line: "f02", after: 2.9, hold: 0.3, text: ["みみの やま"], x: 960, y: 140, size: 160, colors: ["#8a62c9"] },
  { line: "l02b", after: 0, hold: 0.3, text: ["ヒュヴァー ヨウルア！"], x: 960, y: 950, size: 140, colors: CANDY },
  { line: "l04", after: 0, hold: 0.6, text: ["ヒュヴァー ヨウルア！"], x: 960, y: 940, size: 158, colors: CANDY },
  { line: "m02", after: 2.4, hold: 1.5, text: ["またね！"], x: 960, y: 170, size: 200, colors: CANDY },
];

/** タイトル。よみおわると もじが あつまって ほしに なる */
export const TITLE = {
  line: "a02",
  rows: ["サンタさんは", "どこから くるの？"],
  rowAfter: [0.7, 1.7],
  star: { x: 915, y: 670 },
};
