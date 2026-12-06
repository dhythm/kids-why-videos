import React from "react";

/** やさしい みずたま もよう */
export const DotsBg: React.FC<{ color: string; dot: string }> = ({ color, dot }) => (
  <g>
    <rect width={1920} height={1080} fill={color} />
    {new Array(24).fill(0).map((_, i) => (
      <circle
        key={i}
        cx={(i % 8) * 260 + (Math.floor(i / 8) % 2) * 130 + 60}
        cy={Math.floor(i / 8) * 380 + 140}
        r={28}
        fill={dot}
      />
    ))}
  </g>
);

/** おふろば（タイルの かべ と ゆか） */
export const BathroomBg: React.FC<{ floorY?: number }> = ({ floorY = 990 }) => (
  <g>
    <rect width={1920} height={1080} fill="#bfe9f2" />
    {new Array(16).fill(0).map((_, i) => (
      <path key={`v${i}`} d={`M ${i * 128 + 64} 0 L ${i * 128 + 64} ${floorY}`} stroke="#d8f4f9" strokeWidth={6} />
    ))}
    {new Array(9).fill(0).map((_, i) => (
      <path key={`h${i}`} d={`M 0 ${i * 128 + 40} L 1920 ${i * 128 + 40}`} stroke="#d8f4f9" strokeWidth={6} />
    ))}
    {/* まど の ひかり */}
    <rect x={130} y={110} width={260} height={200} rx={30} fill="#f3fcff" stroke="#9fd6e3" strokeWidth={8} />
    <path d="M 260 110 L 260 310 M 130 210 L 390 210" stroke="#9fd6e3" strokeWidth={8} />
    <rect y={floorY} width={1920} height={1080 - floorY} fill="#8fcfdc" />
    {new Array(10).fill(0).map((_, i) => (
      <path key={`f${i}`} d={`M ${i * 200} ${floorY} L ${i * 200 - 60} 1080`} stroke="#a8dce6" strokeWidth={5} />
    ))}
  </g>
);

/** だいどころの テーブル */
export const TableBg: React.FC<{ tableY?: number }> = ({ tableY = 926 }) => (
  <g>
    <DotsBg color="#fff1d9" dot="#ffe6bf" />
    <rect y={tableY} width={1920} height={1080 - tableY} fill="#e8b27e" />
    <rect y={tableY} width={1920} height={18} fill="#d39a64" />
  </g>
);
