import React from "react";

interface BatteryLevelIconProps {
  level: number | null;
  size?: number;
}

export const BatteryLevelIcon: React.FC<BatteryLevelIconProps> = ({
  level,
  size = 16,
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
  const fillWidth = (pct / 100) * 13;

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
        width="17"
        height="11"
        rx="2.2"
        fill="#fff"
        stroke="#64748b"
        strokeWidth="2"
      />
      {level != null && pct > 0 && (
        <rect x="4" y="4.5" width={fillWidth} height="7" rx="1" fill={color} />
      )}
    </svg>
  );
};
