import React from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Bell } from "lucide-react";
import type { NotificationPrefs } from "../../../../utils/ownerPrefs";

interface NotificationPrefsCardProps {
  notifications: NotificationPrefs;
  onToggle: (key: keyof NotificationPrefs) => void;
}

export const NotificationPrefsCard: React.FC<NotificationPrefsCardProps> = ({
  notifications,
  onToggle,
}) => {
  const { t } = useTranslation();

  const prefRowClass =
    "flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50 p-3 transition hover:bg-slate-100/80 dark:border-slate-600/80 dark:bg-slate-800/50 dark:hover:bg-slate-800/80";
  const prefTitleClass =
    "m-0 text-xs font-semibold text-slate-800 dark:text-slate-100";
  const prefDescClass = "m-0 text-[11px] text-slate-500 dark:text-slate-400";

  const notificationItems = [
    {
      key: "binFull" as const,
      label: t("settings.binFullAlerts"),
      desc: t("settings.binFullDesc"),
    },
    {
      key: "deviceOffline" as const,
      label: t("settings.deviceOfflineAlerts"),
      desc: t("settings.deviceOfflineDesc"),
    },
    {
      key: "lowBattery" as const,
      label: t("settings.lowBatteryWarning"),
      desc: t("settings.lowBatteryDesc"),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-[#1E293B]"
    >
      <div className="mb-5 border-b border-slate-100 pb-3 dark:border-slate-700">
        <h2 className="m-0 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
          <Bell className="h-4 w-4 text-emerald-600" />
          {t("settings.notificationsTitle")}
        </h2>
        <p className="m-0 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {t("settings.notificationsSubtitle")}
        </p>
      </div>
      <div className="space-y-3">
        {notificationItems.map((item) => (
          <div key={item.key} className={prefRowClass}>
            <div className="min-w-0">
              <p className={prefTitleClass}>{item.label}</p>
              <p className={prefDescClass}>{item.desc}</p>
            </div>
            <button
              type="button"
              onClick={() => onToggle(item.key)}
              aria-pressed={notifications[item.key]}
              className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full border-none transition-colors ${
                notifications[item.key]
                  ? "bg-emerald-600"
                  : "bg-slate-300 dark:bg-slate-600"
              }`}
            >
              <span
                className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${
                  notifications[item.key] ? "translate-x-5" : ""
                }`}
              />
            </button>
          </div>
        ))}
      </div>
    </motion.div>
  );
};
