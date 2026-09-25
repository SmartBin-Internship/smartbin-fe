import React from "react";
import { useTranslation } from "react-i18next";

export type AlertFilter = "all" | "unread" | "critical" | "warning" | "offline";

interface AlertFilterChipsProps {
  filter: AlertFilter;
  onChange: (filter: AlertFilter) => void;
}

export const AlertFilterChips: React.FC<AlertFilterChipsProps> = ({
  filter,
  onChange,
}) => {
  const { t } = useTranslation();

  const filterLabel = (f: AlertFilter) => {
    if (f === "all") return t("common.all");
    if (f === "unread") return t("common.unread");
    if (f === "critical") return t("common.critical");
    if (f === "warning") return t("common.warning");
    return t("common.offline");
  };

  return (
    <div className="flex flex-wrap gap-2">
      {(["all", "unread", "critical", "warning", "offline"] as const).map(
        (f) => (
          <button
            key={f}
            type="button"
            onClick={() => onChange(f)}
            className={`cursor-pointer rounded-full border-none px-3.5 py-1.5 text-xs font-semibold transition active:scale-[0.97] ${
              filter === f
                ? "bg-emerald-700 text-white shadow-sm dark:bg-emerald-600"
                : "bg-white text-slate-600 hover:bg-slate-50 dark:bg-[#1E293B] dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            {filterLabel(f)}
          </button>
        ),
      )}
    </div>
  );
};
