/** ミミズの からだの 1つの ふし（しっぽ → あたまの じゅん） */
export type BodyPoint = {
  x: number;
  y: number;
  r: number; // ふとさ（はんけい）
  gap: number; // つぎの ふしまでの あいだ
  taper: number; // りょうはしを ほそく する かけざん（0..1）
  angle: number; // すすむ むき（ラジアン）
};

export type BodyParams = {
  segments: number; // ふしの かず
  gap: number; // ふしの あいだ（のびちぢみ なし）
  radius: number; // まんなかの ふとさ
  squeeze: number; // のびちぢみの つよさ（0 = なし）
  phase: number; // のびちぢみの なみの いち（じかんで すすめる）
  wiggle: number; // くねくねの つよさ
  wave: number; // くねくねの こまかさ
};

const SQUEEZE_WAVE = (Math.PI * 2) / 8; // 8 ふしで ひと なみ

function taperAt(t: number): number {
  const tail = Math.min(1, t / 0.35);
  const head = Math.min(1, (1 - t) / 0.15);
  return (0.45 + 0.55 * Math.sqrt(tail)) * (0.7 + 0.3 * Math.sqrt(head));
}

/**
 * ミミズの からだの かたち。あたま（さいごの てん）が (0, 0) で、しっぽは ひだりへ のびる。
 * ちぢんだ ふしは ふとく、のびた ふしは ほそく なる（ふとさ² × あいだ が いつも おなじ）。
 */
export function wormBody(p: BodyParams): BodyPoint[] {
  const n = Math.max(2, Math.round(p.segments));
  const pts: BodyPoint[] = new Array(n);
  let x = 0;
  let y = 0;
  for (let i = n - 1; i >= 0; i--) {
    const gap = p.gap * (1 + p.squeeze * Math.sin(p.phase + i * SQUEEZE_WAVE));
    const taper = taperAt(i / (n - 1));
    const angle = (p.wiggle / 60) * Math.sin(p.wave * i - p.phase * 0.5);
    pts[i] = { x, y, r: p.radius * taper * Math.sqrt(p.gap / gap), gap, taper, angle };
    x -= gap * Math.cos(angle);
    y -= gap * Math.sin(angle);
  }
  return pts;
}

/** ちぢめて のばす たびに stride ずつ まえへ。period フレームで ひと のびちぢみ（もどらない） */
export function crawlStep(frame: number, period: number, stride: number): number {
  const c = Math.max(0, frame) / period;
  const k = c - Math.floor(c);
  return (Math.floor(c) + k * k * (3 - 2 * k)) * stride;
}

/** ふしと ふしの あいだの わっか（すじを えがく ところ） */
export function rings(pts: BodyPoint[]): { x: number; y: number; r: number; angle: number }[] {
  return pts.slice(1).map((p, i) => {
    const q = pts[i];
    return {
      x: (p.x + q.x) / 2,
      y: (p.y + q.y) / 2,
      r: (p.r + q.r) / 2,
      angle: Math.atan2(p.y - q.y, p.x - q.x),
    };
  });
}

/**
 * ひふの しっとり ぐあい（1 = しっとり）。dry フレーム かわいた ところに いると へり、
 * rewet フレーム しめった つちに もどると もとに もどる。
 */
export function skinMoisture(dry: number, rewet: number): number {
  const lost = 1 - Math.exp(-Math.max(0, dry) / 80);
  return 1 - lost * Math.exp(-Math.max(0, rewet) / 40);
}
