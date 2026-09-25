import React from "react";
import { useTranslation } from "react-i18next";
import { RotateCcw, Search, Route } from "lucide-react";
import type { BinStatusType } from "../../../../types/bin";

interface FiltersPanelProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: "all" | BinStatusType;
  onFilterChange: (value: "all" | BinStatusType) => void;
  showRoute: boolean;
  onToggleRoute: () => void;
  routeBinsCount: number;
  routePositionsLength: number;
  routeKm: number;
  routeMinutes: number;
}

export const FiltersPanel: React.FC<FiltersPanelProps> = ({
  searchQuery,
  onSearchChange,
  statusFilter,
  onFilterChange,
  showRoute,
  onToggleRoute,
  routeBinsCount,
  routePositionsLength,
  routeKm,
  routeMinutes,
}) => {
  const { t } = useTranslation();

  const filterLabel = (s: "all" | BinStatusType) =>
    s === "all" ? t("common.all") : t(`common.${s}`);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-[#1E293B]">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="m-0 text-sm font-bold text-slate-800 dark:text-slate-100">
          {t("map.filters")}
        </h3>
        <button
          type="button"
          onClick={() => onFilterChange("all")}
          className="flex cursor-pointer items-center gap-1 border-none bg-transparent text-xs text-slate-500 transition hover:text-emerald-600"
        >
          <RotateCcw className="h-3 w-3" /> {t("map.reset")}
        </button>
      </div>
      <label className="relative mb-3 block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search bins, locations..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-700 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:focus:bg-slate-800"
        />
      </label>
      <div className="flex flex-wrap gap-1.5">
        {(["all", "available", "warning", "full", "offline"] as const).map(
          (s) => (
            <button
              key={s}
              type="button"
              onClick={() => onFilterChange(s)}
              className={`cursor-pointer rounded-full border-none px-2.5 py-1 text-[11px] font-semibold transition active:scale-[0.97] ${
                statusFilter === s
                  ? "bg-emerald-700 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
              }`}
            >
              {filterLabel(s)}
            </button>
          ),
        )}
      </div>
      <button
        type="button"
        onClick={onToggleRoute}
        className={`mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
          showRoute
            ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400"
            : "border-slate-200 bg-transparent text-slate-500 dark:border-slate-600 dark:text-slate-400"
        }`}
      >
        <Route className="h-4 w-4" />
        {showRoute ? "Hide collection route" : "Show collection route"}
      </button>
      {showRoute && routeBinsCount > 0 && (
        <p className="m-0 mt-2 text-[10px] text-slate-500 dark:text-slate-400">
          Route follows {routeBinsCount} full or warning bin
          {routeBinsCount === 1 ? "" : "s"}, highest fill first.
          {routePositionsLength > 1 && (
            <>
              {" "}
              ≈{" "}
              {routeKm < 1
                ? `${Math.round(routeKm * 1000)} m`
                : `${routeKm.toFixed(1)} km`}{" "}
              · ~{routeMinutes} min.
            </>
          )}
        </p>
      )}
    </div>
  );
};
