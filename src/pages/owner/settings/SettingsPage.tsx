import React, { useMemo } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Bell, Lock, UserRound } from "lucide-react";
import { useSettingsForm } from "./hooks/useSettingsForm";
import { useLoginHistory } from "./hooks/useLoginHistory";
import { usePasswordForm } from "./hooks/usePasswordForm";

const tabs = [
  {
    to: "/owner/settings/profile",
    icon: UserRound,
    labelKey: "settings.nav.profile",
    defaultLabel: "Profile",
  },
  {
    to: "/owner/settings/notifications",
    icon: Bell,
    labelKey: "settings.nav.notifications",
    defaultLabel: "Notifications",
  },
  {
    to: "/owner/settings/security",
    icon: Lock,
    labelKey: "settings.nav.security",
    defaultLabel: "Security",
  },
] as const;

export type SettingsOutletContext = {
  settings: ReturnType<typeof useSettingsForm>;
  loginHistory: ReturnType<typeof useLoginHistory>;
  passwordForm: ReturnType<typeof usePasswordForm>;
  latestSuccessfulLogin:
    ReturnType<typeof useLoginHistory>["loginHistory"][number] | null;
  historyLoading: boolean;
};

export const SettingsPage: React.FC = () => {
  const { t } = useTranslation();

  const settings = useSettingsForm();
  const loginHistory = useLoginHistory();
  const passwordForm = usePasswordForm({ setMessage: settings.setMessage });

  const latestSuccessfulLogin = useMemo(() => {
    const list = loginHistory.loginHistory ?? [];
    return list.find((entry) => entry.success === true) ?? null;
  }, [loginHistory.loginHistory]);

  const historyLoading = loginHistory.historyLoading;

  const outletContext: SettingsOutletContext = {
    settings,
    loginHistory,
    passwordForm,
    latestSuccessfulLogin,
    historyLoading,
  };

  return (
    <motion.div
      className="space-y-5 text-left"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
    >
      <div>
        <h1 className="m-0 text-xl font-bold text-slate-900 dark:text-slate-100 sm:text-2xl">
          {t("settings.title")}
        </h1>
        <p className="m-0 mt-1.5 text-sm text-slate-500 dark:text-slate-400">
          {t("settings.subtitle")}
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-[#0F172A]">
        <nav className="flex border-b border-slate-200 dark:border-slate-700">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                className={({ isActive }) =>
                  `relative flex flex-1 items-center justify-center gap-2 px-4 py-3.5 text-sm font-semibold transition ${
                    isActive
                      ? "text-emerald-700 dark:text-emerald-400"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className="h-4 w-4" />
                    <span>
                      {t(tab.labelKey, { defaultValue: tab.defaultLabel })}
                    </span>
                    {isActive && (
                      <span className="absolute inset-x-0 bottom-0 h-0.5 bg-emerald-600 dark:bg-emerald-500" />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-5 sm:p-6">
          <Outlet context={outletContext} />
        </div>
      </div>
    </motion.div>
  );
};
