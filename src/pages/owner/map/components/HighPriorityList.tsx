import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import type { BinCard } from "../../../../types/bin";

interface HighPriorityListProps {
  highPriority: BinCard[];
  routeBins: BinCard[];
  showRoute: boolean;
  hasError: boolean;
  binsEmpty: boolean;
}

export const HighPriorityList: React.FC<HighPriorityListProps> = ({
  highPriority,
  routeBins,
  showRoute,
  hasError,
  binsEmpty,
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="max-h-[38vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-[#1E293B] lg:max-h-none lg:flex-1">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="m-0 text-sm font-bold text-slate-800 dark:text-slate-100">
          {t("map.highPriority")}
        </h3>
        <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-600 dark:bg-rose-900/40 dark:text-rose-400">
          {t("map.highPriorityBins", { count: highPriority.length })}
        </span>
      </div>
      {hasError && binsEmpty ? (
        <p className="m-0 text-xs text-rose-600">{t("map.loadError")}</p>
      ) : highPriority.length === 0 ? (
        <p className="m-0 text-xs text-slate-500">{t("map.noHighPriority")}</p>
      ) : (
        <div className="space-y-2">
          {highPriority.map((bin) => {
            // Show the stop number on the sidebar card when the route is visible
            const routeIndex = showRoute
              ? routeBins.findIndex((rb) => rb.id === bin.id)
              : -1;
            const showStopNumber = routeIndex !== -1;
            const isStart = showStopNumber && routeIndex === 0;
            const isEnd = showStopNumber && routeIndex === routeBins.length - 1;
            return (
              <button
                key={bin.id}
                type="button"
                onClick={() => navigate(`/owner/bins/${bin.id}`)}
                className={`w-full cursor-pointer rounded-xl border p-3 text-left shadow-sm transition hover:shadow-md active:scale-[0.99] ${
                  bin.status === "full"
                    ? "border-rose-200 bg-rose-50/80 dark:border-rose-800 dark:bg-rose-950/30"
                    : "border-amber-200 bg-amber-50/80 dark:border-amber-800 dark:bg-amber-950/30"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="m-0 flex min-w-0 items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                    {showStopNumber && (
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold text-white ${
                          isStart
                            ? "bg-emerald-600"
                            : isEnd
                              ? "bg-slate-900"
                              : bin.status === "full"
                                ? "bg-rose-600"
                                : "bg-amber-600"
                        }`}
                        title={
                          isStart
                            ? "Start of route"
                            : isEnd
                              ? "End of route"
                              : `Stop ${routeIndex + 1}`
                        }
                      >
                        {isStart ? "S" : isEnd ? "E" : routeIndex + 1}
                      </span>
                    )}
                    <span className="truncate">{bin.name}</span>
                  </p>
                  <span
                    className={`shrink-0 text-[10px] font-bold ${
                      bin.status === "full" ? "text-rose-600" : "text-amber-600"
                    }`}
                  >
                    {bin.fill !== null
                      ? `${bin.fill}%`
                      : t(`common.${bin.status}`)}
                  </span>
                </div>
                <p className="m-0 mt-0.5 text-[11px] text-slate-500">
                  {bin.location}
                </p>
                {bin.district ? (
                  <p className="m-0 mt-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                    {bin.district}
                  </p>
                ) : null}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
