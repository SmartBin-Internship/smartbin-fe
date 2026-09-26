import React from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import {
  Trash2,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  WifiOff,
} from "lucide-react";
import { cardHover, statusConfig } from "../utils/statusConfig";

interface KpiGridProps {
  stats: {
    total: number;
    available: number;
    warning: number;
    full: number;
    offline: number;
  };
  loading: boolean;
}

export const KpiGrid: React.FC<KpiGridProps> = ({ stats, loading }) => {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
      {[
        {
          label: t("common.totalBins"),
          value: stats.total,
          icon: Trash2,
          textColor: "text-slate-600 dark:text-slate-300",
          iconBg: "bg-slate-100 dark:bg-slate-800",
          accent: "bg-slate-400",
          surface: "from-slate-50/90 dark:from-slate-800/80",
          ring: "hover:border-slate-300 dark:hover:border-slate-600",
        },
        {
          label: t("common.available"),
          value: stats.available,
          icon: CheckCircle2,
          textColor: statusConfig.available.textColor,
          iconBg: statusConfig.available.iconBg,
          accent: "bg-emerald-500",
          surface: "from-emerald-50/80 dark:from-emerald-950/35",
          ring: "hover:border-emerald-300 dark:hover:border-emerald-700",
        },
        {
          label: t("common.warning"),
          value: stats.warning,
          icon: AlertTriangle,
          textColor: statusConfig.warning.textColor,
          iconBg: statusConfig.warning.iconBg,
          accent: "bg-amber-500",
          surface: "from-amber-50/80 dark:from-amber-950/35",
          ring: "hover:border-amber-300 dark:hover:border-amber-700",
        },
        {
          label: t("common.full"),
          value: stats.full,
          icon: AlertCircle,
          textColor: statusConfig.full.textColor,
          iconBg: statusConfig.full.iconBg,
          accent: "bg-rose-500",
          surface: "from-rose-50/80 dark:from-rose-950/35",
          ring: "hover:border-rose-300 dark:hover:border-rose-700",
        },
        {
          label: t("common.offline"),
          value: stats.offline,
          icon: WifiOff,
          textColor: statusConfig.offline.textColor,
          iconBg: statusConfig.offline.iconBg,
          accent: "bg-slate-400",
          surface: "from-slate-50/90 dark:from-slate-800/80",
          ring: "hover:border-slate-300 dark:hover:border-slate-600",
        },
      ].map((s, i) => {
        const Icon = s.icon;
        return (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...cardHover.transition, delay: i * 0.04 }}
            whileHover={cardHover.whileHover}
            whileTap={cardHover.whileTap}
            className={`relative min-h-[116px] cursor-default overflow-hidden rounded-2xl border border-slate-200/90 bg-gradient-to-br ${s.surface} via-white to-white p-3.5 shadow-sm transition-all duration-300 ease-out hover:shadow-lg ${s.ring} dark:border-slate-700 dark:via-[#1E293B] dark:to-[#1E293B]`}
          >
            <div className={`absolute inset-x-0 top-0 h-1 ${s.accent}`} />
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p
                  className={`m-0 truncate text-sm font-bold uppercase tracking-[0.14em] ${s.textColor}`}
                >
                  {s.label}
                </p>
                <p className="m-0 mt-1.5 text-4xl font-extrabold leading-none tabular-nums tracking-tight text-slate-900 dark:text-slate-50">
                  {loading ? "—" : s.value}
                </p>
              </div>
              <div className={`shrink-0 rounded-lg p-2 shadow-sm ${s.iconBg}`}>
                <Icon className={`h-3.5 w-3.5 ${s.textColor}`} />
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
