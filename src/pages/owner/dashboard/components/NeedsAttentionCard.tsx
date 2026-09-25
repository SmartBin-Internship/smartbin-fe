import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, Clock, Loader2 } from "lucide-react";
import type { BinCard } from "../../../../types/bin";
import { cardHover, statusConfig } from "../utils/statusConfig";
import { LocationRow } from "./LocationRow";

interface NeedsAttentionCardProps {
  needsAttention: BinCard[];
  needsAttentionAll: BinCard[];
  attentionExtra: number;
  loading: boolean;
}

export const NeedsAttentionCard: React.FC<NeedsAttentionCardProps> = ({
  needsAttention,
  attentionExtra,
  loading,
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="flex h-[380px] flex-col rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-[#1E293B] sm:h-[460px] lg:col-span-2 lg:h-auto lg:min-h-[560px]">
      <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-700">
        <h3 className="m-0 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-60 motion-safe:animate-ping" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500" />
          </span>
          {t("dashboard.needsAttention")}
        </h3>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-2.5 py-2.5">
        {loading && (
          <div className="flex flex-1 items-center justify-center gap-2 text-xs text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            {t("common.loading")}
          </div>
        )}

        {!loading && needsAttention.length === 0 && (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-4 text-center">
            <div className="rounded-full bg-emerald-50 p-3 dark:bg-emerald-900/20">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <p className="m-0 text-xs font-medium text-slate-600 dark:text-slate-300">
              {t("dashboard.noAttention")}
            </p>
          </div>
        )}

        {!loading && needsAttention.length > 0 && (
          <div className="flex flex-col gap-2">
            {needsAttention.map((bin, i) => {
              const cfg = statusConfig[bin.status];
              const StatusIcon = cfg.icon;
              return (
                <motion.button
                  key={bin.id}
                  type="button"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    ...cardHover.transition,
                    delay: i * 0.04,
                  }}
                  whileHover={cardHover.whileHover}
                  whileTap={cardHover.whileTap}
                  onClick={() => navigate(`/owner/bins/${bin.id}`)}
                  className="w-full shrink-0 cursor-pointer rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:bg-slate-800"
                >
                  <div className="flex items-start gap-2">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${cfg.iconBg}`}
                    >
                      <StatusIcon className={`h-3.5 w-3.5 ${cfg.textColor}`} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="m-0 flex min-w-0 flex-1 items-center gap-1.5 truncate text-sm font-bold text-slate-800 dark:text-slate-100">
                          <span className="truncate">{bin.name}</span>
                        </p>
                        <span
                          className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-bold uppercase ${cfg.badge}`}
                        >
                          {t(cfg.labelKey)}
                        </span>
                      </div>
                      <LocationRow bin={bin} />
                      <div
                        className={`mt-1.5 flex items-center gap-1 text-[10px] ${cfg.textColor}`}
                      >
                        <Clock className="h-3 w-3" />
                        <span>
                          {t("common.updated")}: {bin.lastUpdated}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.button>
              );
            })}

            {attentionExtra > 0 && (
              <p className="m-0 px-1 text-center text-[11px] text-slate-400">
                {t("dashboard.moreAttention", { count: attentionExtra })}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-slate-100 p-2.5 dark:border-slate-700">
        <button
          type="button"
          onClick={() => navigate("/owner/alerts")}
          className="w-full cursor-pointer rounded-xl border border-emerald-700 bg-emerald-700 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800 active:scale-[0.98] dark:border-emerald-500 dark:bg-emerald-600 dark:text-white dark:hover:bg-emerald-500"
        >
          {t("dashboard.viewAllAlerts")}
        </button>
      </div>
    </div>
  );
};
