import React from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { RefreshCw } from "lucide-react";

interface DashboardPrefsCardProps {
  autoRefresh: boolean;
  refreshInterval: string;
  onToggleAutoRefresh: () => void;
  onRefreshIntervalChange: (value: string) => void;
}

export const DashboardPrefsCard: React.FC<DashboardPrefsCardProps> = ({
  autoRefresh,
  refreshInterval,
  onToggleAutoRefresh,
  onRefreshIntervalChange,
}) => {
  const { t } = useTranslation();

  const prefRowClass =
    "flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50 p-3 transition hover:bg-slate-100/80 dark:border-slate-600/80 dark:bg-slate-800/50 dark:hover:bg-slate-800/80";
  const prefTitleClass =
    "m-0 text-xs font-semibold text-slate-800 dark:text-slate-100";
  const prefDescClass = "m-0 text-[11px] text-slate-500 dark:text-slate-400";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-[#1E293B]"
    >
      <div className="mb-5 border-b border-slate-100 pb-3 dark:border-slate-700">
        <h2 className="m-0 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
          <RefreshCw className="h-4 w-4 text-emerald-600" />
          {t("settings.dashboardPrefTitle")}
        </h2>
        <p className="m-0 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {t("settings.dashboardPrefSubtitle")}
        </p>
      </div>
      <div className="space-y-3">
        <div className={prefRowClass}>
          <div className="min-w-0">
            <p className={prefTitleClass}>{t("settings.autoRefreshData")}</p>
            <p className={prefDescClass}>{t("settings.autoRefreshDesc")}</p>
          </div>
          <button
            type="button"
            onClick={onToggleAutoRefresh}
            aria-pressed={autoRefresh}
            className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full border-none transition-colors ${
              autoRefresh ? "bg-emerald-600" : "bg-slate-300 dark:bg-slate-600"
            }`}
          >
            <span
              className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${
                autoRefresh ? "translate-x-5" : ""
              }`}
            />
          </button>
        </div>
        {autoRefresh && (
          <div className={prefRowClass}>
            <div className="min-w-0">
              <p className={prefTitleClass}>
                {t("settings.refreshFrequency", {
                  defaultValue: "Refresh frequency",
                })}
              </p>
              <p className={prefDescClass}>
                {t("settings.refreshFrequencyDesc", {
                  defaultValue: "How often live data updates",
                })}
              </p>
            </div>
            <select
              value={refreshInterval}
              onChange={(e) => onRefreshIntervalChange(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-emerald-600 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="1">
                {t("settings.interval1", { defaultValue: "1 minute" })}
              </option>
              <option value="5">
                {t("settings.interval5", { defaultValue: "5 minutes" })}
              </option>
              <option value="15">
                {t("settings.interval15", { defaultValue: "15 minutes" })}
              </option>
            </select>
          </div>
        )}
      </div>
    </motion.div>
  );
};
