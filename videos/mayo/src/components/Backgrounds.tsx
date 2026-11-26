import React from "react";

/** おふろ（タイル） */
export const BathBg: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="bathWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#eaf8ff" />
        <stop offset="1" stopColor="#cfeafb" />
      </linearGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#bathWall)" />
    {new Array(12).fill(0).map((_, i) => (
      <path
        key={`v${i}`}
        d={`M ${i * 170 + 40} 0 L ${i * 170 + 40} 1080`}
        stroke="#bfe2f7"
        strokeWidth={6}
      />
    ))}
    {new Array(7).fill(0).map((_, i) => (
      <path
        key={`h${i}`}
        d={`M 0 ${i * 170 + 20} L 1920 ${i * 170 + 20}`}
        stroke="#bfe2f7"
        strokeWidth={6}
      />
    ))}
    <rect x={0} y={960} width={1920} height={120} fill="#9fd0ea" />
  </g>
);

/** へや（かべ と つくえ）。つくえの うえは y = tableY */
export const RoomBg: React.FC<{
  wall?: string;
  stripe?: string;
  tableY?: number;
}> = ({ wall = "#fff4e0", stripe = "#ffecc9", tableY = 918 }) => (
  <g>
    <rect width={1920} height={1080} fill={wall} />
    {new Array(8).fill(0).map((_, i) => (
      <rect
        key={i}
        x={i * 260 - 40}
        y={0}
        width={130}
        height={1080}
        fill={stripe}
      />
    ))}
    <rect x={0} y={tableY} width={1920} height={1080 - tableY} fill="#e3a868" />
    <rect x={0} y={tableY} width={1920} height={26} fill="#c98a4b" />
  </g>
);

/** やさしい みずたま もよう */
export const DotsBg: React.FC<{ color: string; dot: string }> = ({
  color,
  dot,
}) => (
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
