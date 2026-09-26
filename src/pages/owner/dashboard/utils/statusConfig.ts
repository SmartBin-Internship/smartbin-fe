import {
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  WifiOff,
} from "lucide-react";

export const statusConfig = {
  available: {
    labelKey: "common.available",
    icon: CheckCircle2,
    badge:
      "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400",
    bar: "bg-emerald-500",
    border: "border-emerald-300/80 dark:border-emerald-700/60",
    textColor: "text-emerald-600 dark:text-emerald-400",
    iconBg: "bg-emerald-100 dark:bg-emerald-900/30",
    softBg: "bg-emerald-50/70 dark:bg-emerald-950/25",
  },
  warning: {
    labelKey: "common.warning",
    icon: AlertTriangle,
    badge:
      "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400",
    bar: "bg-amber-500",
    border: "border-amber-300 dark:border-amber-700",
    textColor: "text-amber-600 dark:text-amber-400",
    iconBg: "bg-amber-100 dark:bg-amber-900/30",
    softBg: "bg-amber-50 dark:bg-amber-950/30",
  },
  full: {
    labelKey: "common.full",
    icon: AlertCircle,
    badge: "bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-400",
    bar: "bg-rose-500",
    border: "border-rose-300 dark:border-rose-700",
    textColor: "text-rose-600 dark:text-rose-400",
    iconBg: "bg-rose-100 dark:bg-rose-900/30",
    softBg: "bg-rose-50 dark:bg-rose-950/30",
  },
  offline: {
    labelKey: "common.offline",
    icon: WifiOff,
    badge: "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300",
    bar: "bg-slate-400",
    border: "border-slate-300 dark:border-slate-600",
    textColor: "text-slate-500 dark:text-slate-400",
    iconBg: "bg-slate-100 dark:bg-slate-800",
    softBg: "bg-slate-50 dark:bg-slate-800/50",
  },
} as const;

export const cardHover = {
  whileHover: { y: -4, scale: 1.02 },
  whileTap: { scale: 0.98 },
  transition: { type: "spring" as const, stiffness: 320, damping: 22 },
};
