import React from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Gauge } from "lucide-react";
import type { BinCard } from "../../../../../types/bin";
import { detailsStatusConfig } from "../../utils/detailsStatusConfig";

interface FillLevelRingProps {
  bin: BinCard;
}

export const FillLevelRing: React.FC<FillLevelRingProps> = ({ bin }) => {
  const { t } = useTranslation();
  const cfg = detailsStatusConfig[bin.status];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 }}
      whileHover={{ y: -3, scale: 1.01 }}
      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-[#1E293B]"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          {t("binDetails.currentFillLevel")}
        </span>
        <Gauge className="h-4 w-4 text-slate-400" />
      </div>
      <div className="my-6 flex items-center justify-center">
        <div
          className={`flex h-32 w-32 items-center justify-center rounded-full border-[7px] ${cfg.border} bg-slate-50 dark:bg-slate-800/40`}
        >
          <div className="text-center">
            <p className="m-0 text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              {bin.fill !== null ? `${bin.fill}%` : t("common.na")}
            </p>
            <p className="m-0 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {t("binDetails.capacity")}
            </p>
          </div>
        </div>
      </div>
      <div className="text-center text-xs text-slate-400">
        {t("binDetails.realTimeTelemetry", {
          defaultValue: "Real-time level telemetry",
        })}
      </div>
    </motion.div>
  );
};
