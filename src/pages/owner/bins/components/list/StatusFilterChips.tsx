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
            className={`cursor-pointer rounded-full border-none px-3.5 py-1.5 text-xs font-semibold transition active:scale-[0.97] ${
              filter === key
                ? "bg-emerald-700 text-white"
                : "bg-white text-slate-600 hover:bg-slate-50 dark:bg-[#1E293B] dark:text-slate-300"
            }`}
          >
            {filterLabel(key)} ({counts[key]})
          </button>
        ),
      )}
    </div>
  );
};
