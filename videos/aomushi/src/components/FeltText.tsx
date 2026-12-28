import { loadFont } from "@remotion/google-fonts/MPLUSRounded1c";

const { fontFamily } = loadFont("normal", {
  weights: ["900"],
  ignoreTooManyRequestsWarning: true,
});

type Pose = { scale: number; rotate: number; dx?: number; dy: number };

const NARROW = "ィュァょゃゅっ";
const width = (ch: string, size: number) =>
  ch === " " || ch === "　" ? size * 0.35 : size * (NARROW.includes(ch) ? 0.86 : 1.0);

/** フェルトを きりぬいて ぬった ような もじ。1もじずつ うごかせる */
export const FeltText: React.FC<{
  text: string;
  x: number;
  y: number;
  size: number;
  colors: string[];
  tilt?: number;
  pose: (i: number, at: { x: number; y: number }) => Pose;
}> = ({ text, x, y, size, colors, tilt = 0, pose }) => {
  const chars = [...text];
  const total = chars.reduce((s, c) => s + width(c, size), 0);
  let cur = x - total / 2;
  const letters = chars.map((ch, i) => {
    const w = width(ch, size);
    const cx = cur + w / 2;
    cur += w;
    const p = pose(i, { x: cx, y });
    return { ch, cx, p, color: colors[i % colors.length] };
  });
  const shown = letters.filter((l) => l.ch.trim() && l.p.scale > 0.01);
  const place = (l: (typeof letters)[number]) => ({
    transform: `translate(${l.cx + (l.p.dx ?? 0)} ${y + l.p.dy}) rotate(${l.p.rotate}) scale(${l.p.scale})`,
    textAnchor: "middle" as const,
    dominantBaseline: "central" as const,
    fontFamily,
    fontWeight: 900,
    fontSize: size,
    strokeLinejoin: "round" as const,
  });
  return (
    <g transform={`rotate(${tilt} ${x} ${y})`} filter="url(#felt)">
      {shown.map((l, i) => (
        <text key={`o${i}`} {...place(l)} fill="#fff8e8" stroke="#fff8e8" strokeWidth={size * 0.2}>
          {l.ch}
        </text>
      ))}
      {shown.map((l, i) => (
        <g key={`f${i}`}>
          <text {...place(l)} fill={l.color} stroke={l.color} strokeWidth={size * 0.02}>
            {l.ch}
          </text>
          <text
            {...place(l)}
            fill="none"
            stroke="#ffffff"
            strokeOpacity={0.75}
            strokeWidth={size * 0.018}
            strokeDasharray={`${size * 0.05} ${size * 0.045}`}
          >
            {l.ch}
          </text>
        </g>
      ))}
    </g>
  );
};

/** けばだちと かげ。svg の なかに 1つ おく */
export const FeltFilter: React.FC = () => (
  <defs>
    <filter id="felt" x="-20%" y="-40%" width="140%" height="190%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.35" numOctaves={2} seed={4} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={7} result="fuzzy" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.9 0 0 0 -0.34" result="speck" />
      <feComposite in="speck" in2="fuzzy" operator="in" result="grain" />
      <feMerge result="cloth">
        <feMergeNode in="fuzzy" />
        <feMergeNode in="grain" />
      </feMerge>
      <feDropShadow in="cloth" dx={0} dy={9} stdDeviation={7} floodColor="#0b1230" floodOpacity={0.5} />
    </filter>
  </defs>
);
