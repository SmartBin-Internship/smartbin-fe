import React from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Bell, History, List, Loader2, Wrench } from "lucide-react";
import { type HistoryItem, toneClass } from "../../utils/detailsStatusConfig";

interface BinHistoryTableProps {
  history: HistoryItem[];
  historyLoading: boolean;
  historyError: string;
  language: string;
  onRetry: () => void;
}

export const BinHistoryTable: React.FC<BinHistoryTableProps> = ({
  history,
  historyLoading,
  historyError,
  language,
  onRetry,
}) => {
  const { t } = useTranslation();

  const formatTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleString(language, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return iso;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.28 }}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-[#1E293B]"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="m-0 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
          <History className="h-4 w-4 text-emerald-600" />
          {t("binDetails.alertMaintHistory", {
            defaultValue: "Alert & maintenance history",
          })}
        </h3>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Link
            to="/owner/alerts"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 hover:text-emerald-600 dark:border-slate-700 dark:bg-[#1E293B] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-emerald-400"
          >
            <List className="h-3.5 w-3.5" />
            {t("common.viewAll", { defaultValue: "View all" })}
          </Link>
          <Link
            to="/owner/maintenance"
            className="inline-flex items-center gap-1.5 rounded-xl border-none bg-emerald-700 px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm transition hover:bg-emerald-800"
          >
            <Wrench className="h-3.5 w-3.5" />
            {t("binDetails.maintenanceRequest", {
              defaultValue: "Maintenance request",
            })}
          </Link>
        </div>
      </div>

      {historyError && (
        <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-300">
          <span>{historyError}</span>
          <button
            type="button"
            onClick={onRetry}
            className="cursor-pointer border-none bg-transparent font-semibold underline"
          >
            {t("common.retry")}
          </button>
        </div>
      )}

      {historyLoading && history.length === 0 ? (
        <div className="flex items-center gap-2 py-6 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" />
          {t("common.loading")}
        </div>
      ) : history.length === 0 && !historyError ? (
        <p className="m-0 py-6 text-center text-sm text-slate-400">
          {t("binDetails.noHistory", {
            defaultValue: "No alerts or maintenance requests for this bin yet.",
          })}
        </p>
      ) : history.length === 0 ? null : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="text-xs font-bold uppercase tracking-wide text-slate-400">
                <th className="pb-3 pr-3">
                  {t("binDetails.type", { defaultValue: "Type" })}
                </th>
                <th className="pb-3 pr-3">
                  {t("binDetails.detail", { defaultValue: "Detail" })}
                </th>
                <th className="pb-3 pr-3">{t("binDetails.status")}</th>
                <th className="pb-3">
                  {t("binDetails.when", { defaultValue: "When" })}
                </th>
              </tr>
            </thead>
            <tbody>
              {history.map((h) => (
                <tr
                  key={h.id}
                  className="border-t border-slate-100 dark:border-slate-700/60"
                >
                  <td className="py-3 pr-3">
                    <span className="inline-flex items-center gap-1.5">
                      {h.kind === "alert" ? (
                        <Bell className="h-3.5 w-3.5 text-rose-500" />
                      ) : (
                        <Wrench className="h-3.5 w-3.5 text-blue-500" />
                      )}
                      <span className="font-semibold capitalize text-slate-800 dark:text-slate-100">
                        {h.title}
                      </span>
                    </span>
                  </td>
                  <td className="max-w-[280px] py-3 pr-3 text-slate-600 dark:text-slate-300">
                    <span className="line-clamp-2">{h.detail || "—"}</span>
                  </td>
                  <td className="py-3 pr-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold ${toneClass[h.statusTone]}`}
                    >
                      {h.statusLabel}
                    </span>
                  </td>
                  <td className="whitespace-nowrap py-3 text-slate-500 dark:text-slate-400">
                    {formatTime(h.at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </motion.div>
  );
};
