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
