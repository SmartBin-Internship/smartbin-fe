import React from "react";

interface BatteryLevelIconProps {
  level: number | null;
  size?: number;
}

export const BatteryLevelIcon: React.FC<BatteryLevelIconProps> = ({
  level,
  size = 18,
}) => {
  const pct = level == null ? 0 : Math.max(0, Math.min(100, level));
  const color =
    level == null
      ? "#94a3b8"
      : pct >= 60
        ? "#22c55e"
        : pct >= 30
          ? "#f59e0b"
          : "#ef4444";
  const showBolt = level != null && pct >= 85;
  const bodyW = 17;
  const innerW = bodyW - 4;
  const fillW = (pct / 100) * innerW;

  return (
    <svg
      viewBox="0 0 24 16"
      width={size}
      height={Math.round(size * (16 / 24))}
      aria-hidden
      className="shrink-0"
    >
      <rect x="20" y="6" width="2.5" height="4" rx="0.8" fill="#64748b" />
      <rect
        x="2"
        y="2.5"
        width={bodyW}
        height="11"
        rx="2.2"
        fill="#fff"
        stroke="#64748b"
        strokeWidth="2"
      />
      {level != null && pct > 0 && (
        <rect
          x="4"
          y="4.5"
          width={Math.max(fillW, 0)}
          height="7"
          rx="1"
          fill={color}
        />
      )}
      {showBolt && (
        <path
          d="M13.5 4.2 L10.8 7.8 H12.7 L11.8 11.8 L15.2 7.2 H13.2 Z"
          fill="#fff"
        />
      )}
    </svg>
  );
};
