export type Member = { x: number; z: number; /** いまの かたちに わかれてから の びょう */ age: number; seed: number };

const SPREAD = 0.55;
const smooth = (v: number) => { const k = Math.min(1, Math.max(0, v)); return k * k * (3 - 2 * k); };

/** g かい わかれた あとの i ばんめの ばしょ。よこ・おく・よこ… と こうごに わかれる ますめ */
function home(i: number, g: number): { x: number; z: number } {
  let x = 0, z = 0, nx = 1, nz = 1;
  for (let b = 0; b < g; b++) {
    const bit = (i >> (g - 1 - b)) & 1;
    if (b % 2 === 0) { x = x * 2 + bit; nx *= 2; }
    else { z = z * 2 + bit; nz *= 2; }
  }
  const row = z - (nz - 1) / 2;
  return { x: (x - (nx - 1) / 2) * 1.32 + (nz > 1 && z % 2 ? 0.3 : 0), z: row * 0.78 };
}

/** なっとうきんが times の たびに 2つに わかれて ふえる。t の ときの みんなの ばしょ */
export function colony(t: number, times: number[]): Member[] {
  const g = times.filter((x) => t >= x).length;
  const since = g ? t - times[g - 1] : t;
  const k = smooth(since / SPREAD);
  // まえの うごきが おわる まえに また わかれても とばない ように、おやの その ときの ばしょから はじめる
  const parents = g ? colony(times[g - 1] - 1e-9, times.slice(0, g - 1)) : [];
  return Array.from({ length: 2 ** g }, (_, i) => {
    const to = home(i, g);
    if (!g) return { ...to, age: since, seed: i };
    const from = parents[i >> 1];
    return { x: from.x + (to.x - from.x) * k, z: from.z + (to.z - from.z) * k, age: since, seed: i };
  });
}
