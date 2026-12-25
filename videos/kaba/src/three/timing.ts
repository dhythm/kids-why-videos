import envelope from "../envelope.json";
import { wordStarts } from "../lib/words";
import timeline from "../timeline.json";

const ENV = envelope as Record<string, number[]>;
/** ばめんの なかの じかん（びょう）で、せりふの ばしょと こえの おおきさを しらべる */
export function timing(shot: string) {
  const s = timeline.shots.find((x) => x.id === shot);
  if (!s) throw new Error(`ばめんが ありません: ${shot}`);
  const lines = timeline.lines.filter((l) => l.shot === shot);
  const get = (id: string) => {
    const l = lines.find((x) => x.id === id);
    if (!l) throw new Error(`せりふが ありません: ${id}`);
    return l;
  };
  return {
    dur: s.duration,
    at: (id: string) => get(id).start - s.start,
    end: (id: string) => get(id).start - s.start + get(id).duration,
    /** せりふの なかの ことばの はじまり */
    words: (id: string, n: number) => wordStarts(ENV[id], n, get(id).duration, timeline.fps).map((x) => x + get(id).start - s.start),
    amp: (who: string, t: number) => {
      const l = lines.find((x) => x.who === who && t >= x.start - s.start && t < x.start - s.start + x.duration);
      return l ? (ENV[l.id][Math.floor((t - (l.start - s.start)) * timeline.fps)] ?? 0) : 0;
    },
  };
}
export type Timing = ReturnType<typeof timing>;
