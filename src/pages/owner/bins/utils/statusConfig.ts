export const statusConfig = {
  available: {
    labelKey: "common.available",
    bg: "bg-emerald-100 dark:bg-emerald-900/40",
    text: "text-emerald-700 dark:text-emerald-400",
    bar: "bg-emerald-500",
    border: "border-emerald-200 dark:border-emerald-800",
  },
  warning: {
    labelKey: "common.warning",
    bg: "bg-amber-100 dark:bg-amber-900/40",
    text: "text-amber-700 dark:text-amber-400",
    bar: "bg-amber-500",
    border: "border-amber-200 dark:border-amber-800",
  },
  full: {
    labelKey: "common.full",
    bg: "bg-rose-100 dark:bg-rose-900/40",
    text: "text-rose-700 dark:text-rose-400",
    bar: "bg-rose-600",
    border: "border-rose-200 dark:border-rose-800",
  },
  offline: {
    labelKey: "common.offline",
    bg: "bg-slate-200 dark:bg-slate-700",
    text: "text-slate-600 dark:text-slate-300",
    bar: "bg-slate-400",
    border: "border-slate-200 dark:border-slate-700",
  },
} as const;
