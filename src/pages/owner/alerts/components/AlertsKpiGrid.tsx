import React from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { AlertCircle, BellRing, Info, WifiOff } from "lucide-react";

const cardHover = {
  whileHover: { y: -3, scale: 1.01 },
  whileTap: { scale: 0.995 },
  transition: { type: "spring" as const, stiffness: 320, damping: 24 },
};

interface AlertsKpiGridProps {
  unresolvedCount: number;
  offlineCount: number;
  criticalCount: number;
  totalCount: number;
}

export const AlertsKpiGrid: React.FC<AlertsKpiGridProps> = ({
  unresolvedCount,
  offlineCount,
  criticalCount,
  totalCount,
}) => {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[
        {
          label: t("alerts.unresolved"),
          value: unresolvedCount,
          icon: AlertCircle,
          text: "text-rose-600 dark:text-rose-400",
          bg: "bg-rose-100 dark:bg-rose-900/30",
          accent: "bg-rose-500",
          surface: "from-rose-50/80 dark:from-rose-950/35",
          ring: "hover:border-rose-300 dark:hover:border-rose-700",
        },
        {
          label: t("alerts.binsOffline"),
          value: offlineCount,
          icon: WifiOff,
          text: "text-slate-600 dark:text-slate-300",
          bg: "bg-slate-100 dark:bg-slate-800",
          accent: "bg-slate-400",
          surface: "from-slate-50/90 dark:from-slate-800/80",
          ring: "hover:border-slate-300 dark:hover:border-slate-600",
        },
        {
          label: t("alerts.critical"),
          value: criticalCount,
          icon: BellRing,
          text: "text-amber-600 dark:text-amber-400",
          bg: "bg-amber-100 dark:bg-amber-900/30",
          accent: "bg-amber-500",
          surface: "from-amber-50/80 dark:from-amber-950/35",
          ring: "hover:border-amber-300 dark:hover:border-amber-700",
        },
        {
          label: t("alerts.totalAlerts"),
          value: totalCount,
          icon: Info,
          text: "text-blue-600 dark:text-blue-400",
          bg: "bg-blue-100 dark:bg-blue-900/30",
          accent: "bg-blue-500",
          surface: "from-blue-50/80 dark:from-blue-950/35",
          ring: "hover:border-blue-300 dark:hover:border-blue-700",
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
                  className={`m-0 truncate text-sm font-bold uppercase tracking-[0.14em] ${s.text}`}
                >
                  {s.label}
                </p>
                <p className="m-0 mt-1.5 text-4xl font-extrabold leading-none tabular-nums tracking-tight text-slate-900 dark:text-slate-50">
                  {s.value}
                </p>
              </div>
              <div className={`shrink-0 rounded-lg p-2 shadow-sm ${s.bg}`}>
                <Icon className={`h-3.5 w-3.5 ${s.text}`} />
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
