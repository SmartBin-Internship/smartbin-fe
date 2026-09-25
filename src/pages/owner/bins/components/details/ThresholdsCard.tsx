import React from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Layers } from "lucide-react";
import type { SmartBin } from "../../../../../types/bin";

interface ThresholdsCardProps {
  raw: SmartBin;
}

export const ThresholdsCard: React.FC<ThresholdsCardProps> = ({ raw }) => {
  const { t } = useTranslation();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.22 }}
      whileHover={{ y: -2 }}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-[#1E293B]"
    >
      <h3 className="m-0 mb-4 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
        <Layers className="h-4 w-4 text-emerald-600" />
        {t("binDetails.thresholds")}
      </h3>
      <div className="space-y-3.5 text-xs">
        <div className="flex items-center justify-between rounded-xl bg-amber-50/60 p-2.5 dark:bg-amber-900/10">
          <span className="font-semibold text-amber-800 dark:text-amber-400">
            {t("common.warning")}
          </span>
          <span className="font-bold text-amber-700 dark:text-amber-300">
            {raw.warningThreshold}%
          </span>
        </div>
        <div className="flex items-center justify-between rounded-xl bg-rose-50/60 p-2.5 dark:bg-rose-900/10">
          <span className="font-semibold text-rose-800 dark:text-rose-400">
            {t("binDetails.criticalFull")}
          </span>
          <span className="font-bold text-rose-700 dark:text-rose-300">
            {raw.criticalThreshold}%
          </span>
        </div>
        <div className="flex items-center justify-between rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/50">
          <span className="font-semibold text-slate-600 dark:text-slate-300">
            {t("binDetails.depth")}
          </span>
          <span className="font-bold text-slate-800 dark:text-slate-100">
            {raw.binDepthCm ?? "—"} cm
          </span>
        </div>
      </div>
    </motion.div>
  );
};
