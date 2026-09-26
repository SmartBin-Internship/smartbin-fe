import type { MaintenanceRequest } from "../../../../types/maintenance";

export const detailsStatusConfig = {
  available: {
    labelKey: "common.available",
    messageKey: "binDetails.normalMessage",
    badge:
      "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
    border: "border-emerald-500",
    banner:
      "border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/60 dark:bg-emerald-900/20",
    bannerText: "text-emerald-800 dark:text-emerald-300",
  },
  warning: {
    labelKey: "common.warning",
    messageKey: "binDetails.warningMessage",
    badge:
      "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800",
    border: "border-amber-500",
    banner:
      "border-amber-200 dark:border-amber-800/60 bg-amber-50/60 dark:bg-amber-900/20",
    bannerText: "text-amber-800 dark:text-amber-300",
  },
  full: {
    labelKey: "common.full",
    messageKey: "binDetails.fullMessage",
    badge:
      "bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800",
    border: "border-rose-500",
    banner:
      "border-rose-200 dark:border-rose-800/60 bg-rose-50/60 dark:bg-rose-900/20",
    bannerText: "text-rose-800 dark:text-rose-300",
  },
  offline: {
    labelKey: "common.offline",
    messageKey: "binDetails.offlineMessage",
    badge:
      "bg-slate-100 dark:bg-slate-700/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700",
    border: "border-slate-300 dark:border-slate-600",
    banner:
      "border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/50",
    bannerText: "text-slate-700 dark:text-slate-300",
  },
} as const;

export type HistoryItem = {
  id: string;
  kind: "alert" | "maintenance";
  title: string;
  detail: string;
  statusLabel: string;
  statusTone: "rose" | "amber" | "emerald" | "slate" | "blue";
  at: string;
};

export const toneClass = {
  rose: "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300",
  amber: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  emerald:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
  slate: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  blue: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
} as const;

/** Re-export of MaintenanceRequest for convenience in this folder. */
export type { MaintenanceRequest };
