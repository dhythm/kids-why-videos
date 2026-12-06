export type CueLine = { id: string; at: number };

/** せりふ（id）が、シーンの なかで はなしはじめる フレーム */
export function cueAt(lines: CueLine[], id: string): number {
  const line = lines.find((l) => l.id === id);
  if (!line) {
    throw new Error(`台本に ない せりふです: ${id}`);
  }
  return line.at;
}
