import React from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Activity, Battery } from "lucide-react";
import type { BinCard } from "../../../../../types/bin";

interface BatteryCardProps {
  bin: BinCard;
}

export const BatteryCard: React.FC<BatteryCardProps> = ({ bin }) => {
  const { t } = useTranslation();

  const batteryLabelKey =
    bin.battery === null
      ? "binDetails.batteryLabel.na"
      : bin.battery < 30
        ? "binDetails.batteryLabel.low"
        : bin.battery < 60
          ? "binDetails.batteryLabel.fair"
          : bin.battery < 80
            ? "binDetails.batteryLabel.good"
            : "binDetails.batteryLabel.excellent";

  const batteryBarColor =
    bin.battery === null
      ? "bg-slate-300 dark:bg-slate-600"
      : bin.battery < 30
        ? "bg-rose-500"
        : bin.battery < 60
          ? "bg-amber-500"
          : "bg-emerald-500";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      whileHover={{ y: -3, scale: 1.01 }}
      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-[#1E293B]"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          {t("binDetails.battery")}
        </span>
        <Battery className="h-4 w-4 text-slate-400" />
      </div>
      <div className="my-6 text-center">
        <p
          className={`m-0 text-4xl font-extrabold ${
            bin.battery === null
              ? "text-slate-400"
              : bin.battery < 30
                ? "text-rose-600"
                : "text-emerald-600"
          }`}
        >
          {bin.battery !== null ? `${bin.battery}%` : t("common.na")}
        </p>
        <p className="m-0 mt-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
          {t(batteryLabelKey, {
            defaultValue:
              bin.battery !== null && bin.battery >= 80
                ? "Excellent"
                : undefined,
          })}
        </p>
        {bin.battery !== null && (
          <div className="mx-auto mt-3 h-1.5 w-28 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
            <div
              className={`h-full rounded-full transition-all duration-500 ${batteryBarColor}`}
              style={{ width: `${Math.min(100, bin.battery)}%` }}
            />
          </div>
        )}
      </div>
      <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
        <Activity className="h-3.5 w-3.5" />
        {bin.battery !== null
          ? t("binDetails.fromLastReading")
          : t("binDetails.noBatteryTelemetry")}
      </div>
    </motion.div>
  );
};
