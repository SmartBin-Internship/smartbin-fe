import { AlertCircle, Info, WifiOff, AlertTriangle } from "lucide-react";
import type { Alert } from "../../../../types/alert";

export type UiType = keyof typeof typeConfig;

export const typeConfig = {
  critical: {
    labelKey: "common.critical",
    accentBorder: "border-l-rose-500",
    iconBg: "bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-400",
    badge: "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300",
    icon: AlertTriangle,
  },
  warning: {
    labelKey: "common.warning",
    accentBorder: "border-l-amber-500",
    iconBg:
      "bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400",
    badge:
      "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
    icon: AlertCircle,
  },
  offline: {
    labelKey: "common.offline",
    accentBorder: "border-l-slate-400 dark:border-l-slate-500",
    iconBg: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
    badge: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    icon: WifiOff,
  },
  info: {
    labelKey: "common.info",
    accentBorder: "border-l-blue-500",
    iconBg: "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400",
    badge: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    icon: Info,
  },
} as const;

export const mapBackendType = (alert: Alert): UiType => {
  switch (alert.type) {
    case "bin_offline":
      return "offline";
    case "bin_full":
    case "sensor_fault":
    case "damage_reported":
      return "critical";
    case "bin_warning":
    case "battery_low":
      return "warning";
    case "bin_collected":
    case "maintenance_updated":
    case "maintenance_requested":
      return "info";
    default:
      break;
  }
  if (alert.severity === "critical") return "critical";
  if (alert.severity === "high") return "warning";
  return "info";
};

export const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );

export const formatTime = (iso: string, language: string) => {
  try {
    return new Date(iso).toLocaleString(language, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
};

/** Keep full meaning; only drop quoted bin name (already shown as title). */
export const detailMessage = (message: string, binName: string): string => {
  let text = (message || "").trim();
  if (!text) return "—";

  if (binName && binName !== "—") {
    const escaped = binName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    text = text
      .replace(new RegExp(`Bin\\s+"${escaped}"`, "gi"), "this bin")
      .replace(new RegExp(`bin\\s+"${escaped}"`, "gi"), "this bin")
      .replace(new RegExp(`"${escaped}"`, "g"), "")
      .replace(/\s{2,}/g, " ")
      .replace(/^[-—–:\s]+/, "")
      .trim();
  }

  if (!text) return (message || "").trim() || "—";
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const resolveBinLabel = (alert: Alert): string => {
  const name = alert.bin?.name?.trim();
  if (name) return name;
  if (alert.binId) {
    return isUuid(alert.binId) ? `${alert.binId.slice(0, 8)}…` : alert.binId;
  }
  return "—";
};

export function dismissedKey(userId?: string | null) {
  return userId
    ? `smartbin_dismissed_alerts_${userId}`
    : "smartbin_dismissed_alerts_guest";
}

export function seenKey(userId?: string | null) {
  return userId
    ? `smartbin_seen_alerts_${userId}`
    : "smartbin_seen_alerts_guest";
}

export function loadIdSet(key: string): Set<string> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as string[];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

export function saveIdSet(key: string, ids: Set<string>) {
  try {
    localStorage.setItem(key, JSON.stringify([...ids]));
  } catch {
    // ignore
  }
}
