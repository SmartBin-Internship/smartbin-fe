import React from "react";
import { useTranslation } from "react-i18next";
import type { BinStatusType } from "../../../../../types/bin";

interface StatusFilterChipsProps {
  filter: "all" | BinStatusType;
  counts: {
    all: number;
    available: number;
    warning: number;
    full: number;
    offline: number;
  };
  onChange: (filter: "all" | BinStatusType) => void;
}

export const StatusFilterChips: React.FC<StatusFilterChipsProps> = ({
  filter,
  counts,
  onChange,
}) => {
  const { t } = useTranslation();

  const filterLabel = (key: "all" | BinStatusType) =>
    key === "all" ? t("common.all") : t(`common.${key}`);

  return (
    <div className="flex flex-wrap gap-2">
      {(["all", "available", "warning", "full", "offline"] as const).map(
        (key) => (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition active:scale-[0.97] ${
              filter === key
                ? "border-emerald-700 bg-emerald-700 text-white dark:border-emerald-500 dark:bg-emerald-600 dark:ring-1 dark:ring-emerald-400/40"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-slate-500 dark:hover:bg-slate-700/70"
            }`}
          >
            {filterLabel(key)} ({counts[key]})
          </button>
        ),
      )}
    </div>
  );
};
