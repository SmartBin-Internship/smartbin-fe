import type React from "react";
import { Battery, Cpu, HelpCircle, Settings2 } from "lucide-react";
import type {
  MaintenanceIssueType,
  MaintenanceStatus,
} from "../../../../types/maintenance";

export const PAGE_SIZE = 7;

export const statusConfig: Record<
  MaintenanceStatus,
  { labelKey: string; color: string; bg: string; dot: string }
> = {
  pending: {
    labelKey: "maintenance.status.pending",
    color: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-50 dark:bg-rose-900/25",
    dot: "bg-rose-500",
  },
  in_progress: {
    labelKey: "maintenance.status.inProgress",
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-900/25",
    dot: "bg-amber-500",
  },
  completed: {
    labelKey: "maintenance.status.completed",
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-50 dark:bg-emerald-900/25",
    dot: "bg-emerald-500",
  },
};

export const ISSUE_TYPES: {
  value: MaintenanceIssueType;
  icon: React.ElementType;
}[] = [
  { value: "battery", icon: Battery },
  { value: "sensor", icon: Cpu },
  { value: "hardware", icon: Settings2 },
  { value: "other", icon: HelpCircle },
];

export const TIMELINE: MaintenanceStatus[] = [
  "pending",
  "in_progress",
  "completed",
];

export function statusIndex(s: MaintenanceStatus) {
  return TIMELINE.indexOf(s);
}

export const backdropMotion = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.22, ease: "easeOut" as const },
};

export const modalMotion = {
  initial: { opacity: 0, y: 16, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0 },
  transition: {
    duration: 0.24,
    ease: "easeOut" as const,
  },
};

/** Small colored badge for a bin's status (available / warning / full / offline). */
export function binStatusBadge(status: string): {
  label: string;
  className: string;
} {
  switch (status) {
    case "available":
      return {
        label: "Available",
        className:
          "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
      };
    case "warning":
      return {
        label: "Warning",
        className:
          "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
      };
    case "full":
      return {
        label: "Full",
        className:
          "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300",
      };
    case "offline":
      return {
        label: "Offline",
        className:
          "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300",
      };
    default:
      return {
        label: status,
        className:
          "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
      };
  }
}
