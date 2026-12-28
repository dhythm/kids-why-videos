import type { CaptionAt } from "./lib/caption.ts";
import beats from "./beats.json" with { type: "json" };

export type Caption = CaptionAt & { text: string; x: number; y: number; size: number; colors: string[]; tilt?: number };
export const CANDY = ["#e8483f", "#f08a24", "#3f9a57", "#3b7fd0", "#c65a9e"];

/** がめんに だす ことば。after は せりふの はじまりからの びょう（beats.json は 声の 波形から はかった） */
export const CAPTIONS: Caption[] = [
  { line: "b03", after: 0, hold: 0.4, text: "ぷちん！", x: 960, y: 170, size: 210, colors: ["#f08a24"], tilt: -6 },
  { line: "d01", after: beats.wriggle, hold: 0.2, text: "くねくね", x: 1330, y: 250, size: 170, colors: ["#3b7fd0"], tilt: 6 },
  { line: "e03", after: beats.squeeze, hold: 0.2, text: "ぎゅーっ！", x: 960, y: 160, size: 190, colors: ["#e8483f"] },
  { line: "f01", after: beats.grow[0], hold: 0.4, text: "にょき にょき！", x: 960, y: 940, size: 150, colors: ["#3f9a57"] },
  { line: "g01", after: beats.precious, hold: 0.4, text: "だいじ", x: 960, y: 170, size: 200, colors: ["#c65a9e"] },
  { line: "h02", after: beats.bye, hold: 1.6, text: "またね！", x: 960, y: 170, size: 200, colors: CANDY },
];

export const TITLE = { line: "c01", rows: ["トカゲの しっぽは", "どうして きれても へいきなの？"], rowAt: beats.titleRows, sizes: [165, 122] };
