import narration from "../narration.json";
import manifest from "../voiceover-manifest.json";

const FPS = 30;

/** せりふ id が シーンの なかで はじまる フレーム（絵の うごきを せりふに あわせる） */
export function atOf(id: string): number {
  const l = narration.find((n) => n.id === id);
  if (!l) {
    throw new Error(`せりふが ありません: ${id}`);
  }
  return l.at;
}

/** せりふ id が シーンの なかで おわる フレーム */
export function endOf(id: string): number {
  const m = (manifest as Record<string, { duration: number }>)[id];
  if (!m) {
    throw new Error(`ナレーション音声が ありません: ${id}`);
  }
  return atOf(id) + Math.ceil(m.duration * FPS);
}
