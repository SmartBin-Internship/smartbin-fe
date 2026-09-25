import React from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Loader2, TrendingUp } from "lucide-react";
import type { SensorReading } from "../../../../../services/sensor-reading.service";
import type { SmartBin } from "../../../../../types/bin";
import { localDateKey } from "../../utils/dateKey";
import { readingStatus } from "../../utils/readingsStatus";

interface FillHistory7dChartProps {
  readings: SensorReading[];
  readingsLoading: boolean;
  readingsError: string;
  raw: SmartBin;
  language: string;
  onRetry: () => void;
}

export const FillHistory7dChart: React.FC<FillHistory7dChartProps> = ({
  readings,
  readingsLoading,
  readingsError,
  raw,
  language,
  onRetry,
}) => {
  const { t } = useTranslation();

  const fillHistory7d = (() => {
    const days: { key: string; label: string; value: number | null }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      days.push({
        key: localDateKey(d),
        label: d.toLocaleDateString(language, { weekday: "short" }),
        value: null,
      });
    }
    for (const r of readings) {
      const key = localDateKey(r.recordedAt);
      const day = days.find((x) => x.key === key);
      if (day) {
        day.value =
          day.value === null
            ? r.fillLevelPct
            : Math.max(day.value, r.fillLevelPct);
      }
    }
    return days;
  })();

  const hasFillHistory = fillHistory7d.some((d) => d.value !== null);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      whileHover={{ y: -3, scale: 1.01 }}
      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-[#1E293B]"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          {t("binDetails.fillHistory7d", {
            defaultValue: "Fill level history (7 days)",
          })}
        </span>
        <TrendingUp className="h-4 w-4 text-slate-400" />
      </div>

      {readingsLoading && readings.length === 0 ? (
        <div className="flex flex-1 items-center justify-center gap-2 py-6 text-xs text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" />
          {t("common.loading")}
        </div>
      ) : readingsError ? (
        <div className="my-6 flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-300">
          <span>{readingsError}</span>
          <button
            type="button"
            onClick={onRetry}
            className="cursor-pointer border-none bg-transparent font-semibold underline"
          >
            {t("common.retry")}
          </button>
        </div>
      ) : !hasFillHistory ? (
        <p className="m-0 py-8 text-center text-xs text-slate-400">
          {t("binDetails.noFillHistory", {
            defaultValue: "No sensor readings in the last 7 days.",
          })}
        </p>
      ) : (
        <div className="my-4 flex h-44 items-end justify-between gap-2 px-0.5">
          {fillHistory7d.map((d) => {
            const st =
              d.value !== null
                ? readingStatus(
                    d.value,
                    raw.criticalThreshold,
                    raw.warningThreshold,
                  )
                : "normal";
            const barColor =
              d.value === null
                ? "bg-transparent"
                : st === "critical"
                  ? "bg-rose-500"
                  : st === "warning"
                    ? "bg-amber-500"
                    : "bg-emerald-500";
            const pct =
              d.value === null ? 0 : Math.min(100, Math.max(0, d.value));
            return (
              <div
                key={d.key}
                className="flex flex-1 flex-col items-center justify-end gap-1"
                title={d.value !== null ? `${d.label}: ${d.value}%` : d.label}
              >
                <span className="text-[10px] font-bold tabular-nums text-slate-500">
                  {d.value !== null ? `${d.value}%` : "—"}
                </span>
                <div className="relative flex h-32 w-full items-end overflow-hidden rounded-md bg-slate-100 dark:bg-slate-800/60">
                  <div className="pointer-events-none absolute inset-0">
                    <div className="absolute left-0 right-0 top-1/4 h-px bg-slate-200/70 dark:bg-slate-700/50" />
                    <div className="absolute left-0 right-0 top-1/2 h-px bg-slate-200/70 dark:bg-slate-700/50" />
                    <div className="absolute left-0 right-0 top-3/4 h-px bg-slate-200/70 dark:bg-slate-700/50" />
                  </div>
                  <div
                    className={`relative w-full rounded-md transition-all duration-500 ${barColor}`}
                    style={{
                      height: `${pct}%`,
                      minHeight: d.value !== null && d.value > 0 ? 6 : 0,
                    }}
                  />
                </div>
                <span className="text-[10px] font-semibold uppercase text-slate-400">
                  {d.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};
