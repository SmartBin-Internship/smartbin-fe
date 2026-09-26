import React from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { List, Loader2 } from "lucide-react";
import type { SensorReading } from "../../../../../services/sensor-reading.service";
import type { SmartBin } from "../../../../../types/bin";
import { readingStatus } from "../../utils/readingsStatus";

interface RecentReadingsTableProps {
  readings: SensorReading[];
  readingsLoading: boolean;
  readingsError: string;
  raw: SmartBin;
  language: string;
}

export const RecentReadingsTable: React.FC<RecentReadingsTableProps> = ({
  readings,
  readingsLoading,
  readingsError,
  raw,
  language,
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
      transition={{ delay: 0.18 }}
      whileHover={{ y: -2 }}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-[#1E293B]"
    >
      <h3 className="m-0 mb-4 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
        <List className="h-4 w-4 text-emerald-600" />
        {t("binDetails.recentReadings", {
          defaultValue: "Recent sensor readings",
        })}
      </h3>

      {readingsLoading && readings.length === 0 ? (
        <div className="flex items-center gap-2 py-6 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" />
          {t("common.loading")}
        </div>
      ) : readingsError ? (
        <p className="m-0 py-4 text-center text-sm text-amber-700 dark:text-amber-300">
          {readingsError}
        </p>
      ) : readings.length === 0 ? (
        <p className="m-0 py-8 text-center text-sm text-slate-400">
          {t("binDetails.noReadings", {
            defaultValue: "No sensor readings yet.",
          })}
        </p>
      ) : (
        <div className="max-h-[420px] overflow-y-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 bg-white dark:bg-[#1E293B]">
              <tr className="text-xs font-bold uppercase tracking-wide text-slate-400">
                <th className="pb-3 pr-2 font-bold">
                  {t("binDetails.timestamp", { defaultValue: "Timestamp" })}
                </th>
                <th className="pb-3 pr-2 font-bold">
                  {t("binDetails.fillLevel", { defaultValue: "Fill level" })}
                </th>
                <th className="pb-3 pr-2 font-bold">
                  {t("binDetails.battery")}
                </th>
                <th className="pb-3 font-bold">{t("binDetails.status")}</th>
              </tr>
            </thead>
            <tbody>
              {readings.slice(0, 12).map((r) => {
                const st = readingStatus(
                  r.fillLevelPct,
                  raw.criticalThreshold,
                  raw.warningThreshold,
                );
                const statusStyle =
                  st === "critical"
                    ? "text-rose-600 dark:text-rose-400"
                    : st === "warning"
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-emerald-600 dark:text-emerald-400";
                return (
                  <tr
                    key={r.id}
                    className="border-t border-slate-100 dark:border-slate-700/60"
                  >
                    <td className="py-3 pr-2 text-slate-500 dark:text-slate-400">
                      {formatTime(r.recordedAt)}
                    </td>
                    <td className="py-3 pr-2 font-bold text-slate-800 dark:text-slate-100">
                      {r.fillLevelPct}%
                    </td>
                    <td className="py-3 pr-2 text-slate-600 dark:text-slate-300">
                      {r.batteryPct !== null
                        ? `${r.batteryPct}%`
                        : t("common.na")}
                    </td>
                    <td
                      className={`py-3 text-xs font-bold uppercase ${statusStyle}`}
                    >
                      {t(`binDetails.readingStatus.${st}`, {
                        defaultValue: st,
                      })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </motion.div>
  );
};
