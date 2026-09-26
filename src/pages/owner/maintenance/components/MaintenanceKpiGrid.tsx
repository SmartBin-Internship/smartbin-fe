import React from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Clock, Wrench } from "lucide-react";

const cardHover = {
  whileHover: { y: -4, scale: 1.02 },
  whileTap: { scale: 0.98 },
  transition: { type: "spring" as const, stiffness: 320, damping: 22 },
};

interface MaintenanceKpiGridProps {
  counts: {
    pending: number;
    in_progress: number;
    completed: number;
    total: number;
  };
  loading: boolean;
}

export const MaintenanceKpiGrid: React.FC<MaintenanceKpiGridProps> = ({
  counts,
  loading,
}) => {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[
        {
          label: t("maintenance.openTickets"),
          value: counts.pending,
          icon: AlertCircle,
          text: "text-rose-600 dark:text-rose-400",
          bg: "bg-rose-100 dark:bg-rose-900/30",
          accent: "bg-rose-500",
          surface: "from-rose-50/80 dark:from-rose-950/35",
          ring: "hover:border-rose-300 dark:hover:border-rose-700",
        },
        {
          label: t("maintenance.activeRepairs"),
          value: counts.in_progress,
          icon: Wrench,
          text: "text-amber-600 dark:text-amber-400",
          bg: "bg-amber-100 dark:bg-amber-900/30",
          accent: "bg-amber-500",
          surface: "from-amber-50/80 dark:from-amber-950/35",
          ring: "hover:border-amber-300 dark:hover:border-amber-700",
        },
        {
          label: t("maintenance.resolved24h"),
          value: counts.completed,
          icon: CheckCircle2,
          text: "text-emerald-600 dark:text-emerald-400",
          bg: "bg-emerald-100 dark:bg-emerald-900/30",
          accent: "bg-emerald-500",
          surface: "from-emerald-50/80 dark:from-emerald-950/35",
          ring: "hover:border-emerald-300 dark:hover:border-emerald-700",
        },
        {
          label: t("maintenance.avgResponse"),
          value: counts.total,
          icon: Clock,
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
            {...cardHover}
            transition={{ ...cardHover.transition, delay: i * 0.05 }}
            className={`relative min-h-[116px] cursor-default overflow-hidden rounded-2xl border border-slate-200/90 bg-gradient-to-br ${s.surface} via-white to-white p-3.5 shadow-sm transition-all duration-300 ease-out hover:shadow-lg ${s.ring} dark:border-slate-700 dark:via-[#1E293B] dark:to-[#1E293B]`}
          >
            <div className={`absolute inset-x-0 top-0 h-1 ${s.accent}`} />
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p
                  className={`m-0 truncate text-xs font-bold uppercase tracking-[0.14em] ${s.text}`}
                >
                  {s.label}
                </p>
                <p className="m-0 mt-1.5 text-4xl font-extrabold leading-none tabular-nums tracking-tight text-slate-900 dark:text-slate-50">
                  {loading ? "—" : s.value}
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
