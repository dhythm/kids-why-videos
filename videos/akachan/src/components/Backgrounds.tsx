import React from "react";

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

/** だいどころ（かべ と テーブル）。tableY が テーブルの たかさ */
export const KitchenBg: React.FC<{ tableY?: number; wall?: string }> = ({
  tableY = 820,
  wall = "#fff3dc",
}) => (
  <g>
    <rect width={1920} height={1080} fill={wall} />
    {new Array(10).fill(0).map((_, i) => (
      <rect
        key={i}
        x={i * 200 - 20}
        y={0}
        width={100}
        height={tableY}
        fill="#ffe9c2"
        opacity={0.6}
      />
    ))}
    <rect y={tableY} width={1920} height={1080 - tableY} fill="#d9a066" />
    <rect y={tableY} width={1920} height={22} fill="#b97e46" />
    {new Array(6).fill(0).map((_, i) => (
      <path
        key={i}
        d={`M ${i * 340} ${tableY + 80 + (i % 2) * 70} q 120 -20 260 0`}
        stroke="#c48a52"
        strokeWidth={8}
        fill="none"
        strokeLinecap="round"
      />
    ))}
  </g>
);

/** おへや（まど・ラグ） */
export const RoomBg: React.FC<{ floorY?: number }> = ({ floorY = 820 }) => (
  <g>
    <rect width={1920} height={1080} fill="#fff1dc" />
    {new Array(13).fill(0).map((_, i) => (
      <rect key={i} x={i * 160} y={0} width={70} height={floorY} fill="#ffe6c6" opacity={0.7} />
    ))}
    <g transform="translate(250 190)">
      <rect width={330} height={300} rx={20} fill="#bfe8ff" stroke="#2b2b4a" strokeWidth={7} />
      <ellipse cx={110} cy={110} rx={60} ry={26} fill="#ffffff" />
      <ellipse cx={236} cy={190} rx={48} ry={20} fill="#ffffff" />
      <path d="M 165 0 V 300 M 0 150 H 330" stroke="#ffffff" strokeWidth={14} />
      <rect width={330} height={300} rx={20} fill="none" stroke="#2b2b4a" strokeWidth={7} />
    </g>
    <rect y={floorY} width={1920} height={1080 - floorY} fill="#e3b079" />
    <rect y={floorY} width={1920} height={16} fill="#c48a52" />
    <ellipse cx={980} cy={960} rx={720} ry={90} fill="#ffc4d3" />
    <ellipse cx={980} cy={960} rx={620} ry={70} fill="#ffdbe4" />
  </g>
);
