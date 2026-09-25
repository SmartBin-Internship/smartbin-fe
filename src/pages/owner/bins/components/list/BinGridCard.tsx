import React from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { AlertTriangle, Clock, Loader2, MapPin, Wrench } from "lucide-react";
import type { BinCard } from "../../../../../types/bin";
import { statusConfig } from "../../utils/statusConfig";
import { batteryTextColor } from "../../utils/batteryHelpers";
import { BatteryLevelIcon } from "./BatteryLevelIcon";

const cardHover = {
  whileHover: { y: -3, scale: 1.01 },
  whileTap: { scale: 0.985 },
  transition: { type: "spring" as const, stiffness: 320, damping: 24 },
};

interface BinGridCardProps {
  bin: BinCard;
  index: number;
  reporting: boolean;
  onViewDetails: (id: string) => void;
  onReportIssue: (id: string) => void;
}

export const BinGridCard: React.FC<BinGridCardProps> = ({
  bin,
  index,
  reporting,
  onViewDetails,
  onReportIssue,
}) => {
  const { t } = useTranslation();
  const cfg = statusConfig[bin.status];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        ...cardHover.transition,
        delay: Math.min(index * 0.03, 0.24),
      }}
      whileHover={cardHover.whileHover}
      whileTap={cardHover.whileTap}
      className={`flex flex-col justify-between rounded-2xl border ${cfg.border} bg-white p-4 shadow-sm transition duration-300 ease-out hover:shadow-lg dark:bg-[#1E293B]`}
    >
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          {bin.status === "full" ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600 dark:bg-rose-900/30 dark:text-rose-400">
              <AlertTriangle className="h-3 w-3" /> {t("bins.actionRequired")}
            </span>
          ) : (
            <span />
          )}
          <span
            className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-bold ${cfg.bg} ${cfg.text}`}
          >
            {t(cfg.labelKey)}
          </span>
        </div>

        <p className="m-0 truncate text-base font-bold text-slate-800 dark:text-slate-100">
          {bin.name}
        </p>

        {/* Location left · District right */}
        <div className="mt-1.5 flex items-start justify-between gap-2">
          <p className="m-0 flex min-w-0 flex-1 items-center gap-1 text-sm text-slate-600 dark:text-slate-300">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{bin.location}</span>
          </p>
          {bin.district ? (
            <span className="shrink-0 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
              {bin.district}
            </span>
          ) : null}
        </div>

        <div className="mt-4">
          <div className="flex justify-between text-xs font-bold text-slate-500 dark:text-slate-300">
            <span>{t("bins.fillLevel")}</span>
            <span>{bin.fill !== null ? `${bin.fill}%` : t("common.na")}</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
            {bin.fill !== null && (
              <div
                className={`h-full rounded-full transition-all duration-500 ${cfg.bar}`}
                style={{ width: `${Math.min(100, bin.fill)}%` }}
              />
            )}
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-700/60">
          <span
            className={`flex items-center gap-2 font-semibold ${batteryTextColor(bin.battery)}`}
          >
            <BatteryLevelIcon level={bin.battery} size={18} />
            {bin.battery !== null ? `${bin.battery}%` : t("common.na")}
          </span>
          <span className="flex items-center gap-1 text-slate-500">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {bin.lastUpdated}
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          transition={{ duration: 0.15 }}
          onClick={() => onViewDetails(bin.id)}
          className="w-full cursor-pointer rounded-xl border-none bg-emerald-700 py-2 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-emerald-800 dark:bg-emerald-600"
        >
          {t("bins.viewDetails")}
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          transition={{ duration: 0.15 }}
          disabled={reporting}
          onClick={() => onReportIssue(bin.id)}
          className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-transparent py-2 text-sm font-medium text-slate-600 transition-all duration-200 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 disabled:cursor-wait disabled:opacity-70 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/30 dark:hover:text-emerald-300"
        >
          {reporting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Wrench className="h-3.5 w-3.5" />
          )}
          {t("bins.reportIssue", { defaultValue: "Report Issue" })}
        </motion.button>
      </div>
    </motion.div>
  );
};
