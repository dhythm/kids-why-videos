import type { CaptionAt } from "./lib/caption.ts";

export type Caption = CaptionAt & { text: string; x: number; y: number; size: number; colors: string[]; tilt?: number };
const CANDY = ["#e8483f", "#f08a24", "#3f9a57", "#3b7fd0", "#c65a9e"];
const GREEN = ["#3f9a57", "#6aa83a"];
const SKY = ["#3b7fd0", "#c65a9e"];

/** がめんに だす ことば（よめる 子には もじ、よめない 子には かざり） */
export const CAPTIONS: Caption[] = [
  { line: "a02", after: 1.0, hold: 0.6, text: "あおむし", x: 960, y: 150, size: 180, colors: GREEN },
  { line: "c01", after: 1.9, hold: 0.4, text: "たまご", x: 960, y: 150, size: 190, colors: ["#e8a01e", "#f08a24"] },
  { line: "d01", after: 0, hold: 0.2, text: "もぐもぐ もぐもぐ", x: 960, y: 145, size: 150, colors: GREEN, tilt: -2 },
  { line: "d02", after: 2.9, hold: 0.8, text: "どんどん おおきく！", x: 960, y: 145, size: 145, colors: CANDY },
  { line: "e02", after: 0.8, hold: 0.5, text: "ぎゅっ！", x: 520, y: 190, size: 190, colors: ["#e8483f", "#f08a24"], tilt: -5 },
  { line: "e05", after: 0, hold: 1.0, text: "さなぎ", x: 520, y: 190, size: 200, colors: GREEN },
  { line: "f02", after: 2.1, hold: 0.4, text: "だいへんしん！", x: 960, y: 150, size: 170, colors: CANDY },
  { line: "i02", after: 1.6, hold: 0.7, text: "でたー！", x: 480, y: 170, size: 200, colors: CANDY, tilt: -4 },
  { line: "i03", after: 1.1, hold: 0.3, text: "しわしわ", x: 480, y: 170, size: 180, colors: ["#8a7fb0", "#a08cc0"], tilt: -3 },
  { line: "i05", after: 0, hold: 0.9, text: "ぴーん！", x: 480, y: 160, size: 210, colors: SKY },
  { line: "j01", after: 0.1, hold: 1.2, text: "とべたよー！", x: 960, y: 150, size: 190, colors: CANDY },
  { line: "k01", after: 2.3, hold: 0.5, text: "ストローみたいな くち", x: 960, y: 965, size: 130, colors: ["#f08a24", "#e8483f"] },
  { line: "l02", after: 0, hold: 0.6, text: "おなじ こ！", x: 960, y: 150, size: 180, colors: CANDY },
  { line: "m02", after: 0, hold: 1.5, text: "またねー！", x: 960, y: 150, size: 190, colors: CANDY },
];

export const TITLE = { line: "b01", rows: ["あおむしは どうやって", "ちょうちょに なるの？"], rowAfter: [0, 1.05] };
/** タイトル（書き出す ファイルの なまえと 一字一句 おなじ） */
export const FULL_TITLE = TITLE.rows.join(" ");
