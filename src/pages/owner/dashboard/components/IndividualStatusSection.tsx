import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowDownUp, ArrowRight, Loader2 } from "lucide-react";
import type { BinCard } from "../../../../types/bin";
import { cardHover, statusConfig } from "../utils/statusConfig";
import { LocationRow } from "./LocationRow";
import { BatteryLevelIcon } from "./BatteryLevelIcon";

interface IndividualStatusSectionProps {
  individualBins: BinCard[];
  loading: boolean;
  error: string;
  sortFillDescending: boolean;
  onToggleSort: () => void;
}

export const IndividualStatusSection: React.FC<
  IndividualStatusSectionProps
> = ({ individualBins, loading, error, sortFillDescending, onToggleSort }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="m-0 text-sm font-bold text-slate-800 dark:text-slate-100">
          {t("dashboard.individualStatus")}
        </h3>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleSort}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#1E293B] dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label={`Sort by fill level, ${sortFillDescending ? "highest first" : "lowest first"}`}
          >
            Sort by: Fill level
            <ArrowDownUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => navigate("/owner/bins")}
            className="cursor-pointer border-none bg-transparent text-xs font-semibold text-emerald-600 transition hover:underline"
          >
            {t("common.viewAll")} <ArrowRight className="inline h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin" />
          {t("dashboard.loadingBins")}
        </div>
      ) : individualBins.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 py-12 text-center text-sm text-slate-500 dark:border-slate-700">
          {error ? t("dashboard.loadError") : t("dashboard.noBins")}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {individualBins.map((bin, i) => {
            const cfg = statusConfig[bin.status];
            return (
              <motion.button
                key={bin.id}
                type="button"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  ...cardHover.transition,
                  delay: 0.05 + i * 0.04,
                }}
                whileHover={cardHover.whileHover}
                whileTap={cardHover.whileTap}
                onClick={() => navigate(`/owner/bins/${bin.id}`)}
                className={`cursor-pointer rounded-2xl border ${cfg.border} bg-white p-4 text-left shadow-sm transition hover:shadow-md dark:bg-[#1E293B]`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="m-0 min-w-0 flex-1 truncate text-sm font-bold text-slate-800 dark:text-slate-100">
                    {bin.name}
                  </p>
                  <span
                    className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-bold uppercase ${cfg.badge}`}
                  >
                    {t(cfg.labelKey)}
                  </span>
                </div>

                <LocationRow bin={bin} />

                <div className="mt-4">
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-wide text-slate-400">
                    <span>{t("dashboard.fillLevel")}</span>
                    <span className="tabular-nums">
                      {bin.fill !== null ? `${bin.fill}%` : t("common.na")}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                    {bin.fill !== null && (
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${cfg.bar}`}
                        style={{ width: `${Math.min(100, bin.fill)}%` }}
                      />
                    )}
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <BatteryLevelIcon level={bin.battery} />
                    {bin.battery !== null ? `${bin.battery}%` : t("common.na")}
                  </span>
                  <span className="flex items-center gap-1">
                    {bin.lastUpdated}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
};
