import React from "react";
import { useTranslation } from "react-i18next";
import type { MaintenanceStatus } from "../../../../types/maintenance";

interface StatusFilterChipsProps {
  filter: "all" | MaintenanceStatus;
  counts: {
    pending: number;
    in_progress: number;
    completed: number;
  };
  onChange: (filter: "all" | MaintenanceStatus) => void;
}

export const StatusFilterChips: React.FC<StatusFilterChipsProps> = ({
  filter,
  counts,
  onChange,
}) => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-wrap gap-2">
      {(["all", "pending", "in_progress", "completed"] as const).map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onChange(s)}
          className={`cursor-pointer rounded-full border-none px-3.5 py-1.5 text-xs font-semibold transition active:scale-[0.97] ${
            filter === s
              ? "bg-emerald-700 text-white shadow-sm"
              : "bg-white text-slate-600 hover:bg-slate-50 dark:bg-[#1E293B] dark:text-slate-300 dark:hover:bg-slate-800"
          }`}
        >
          {s === "all"
            ? t("common.all")
            : t(`maintenance.status.${s === "in_progress" ? "inProgress" : s}`)}
          {s !== "all" && (
            <span className="ml-1 opacity-70">
              (
              {s === "pending"
                ? counts.pending
                : s === "in_progress"
                  ? counts.in_progress
                  : counts.completed}
              )
            </span>
          )}
        </button>
      ))}
    </div>
  );
};
