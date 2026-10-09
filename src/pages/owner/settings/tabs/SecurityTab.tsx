import React from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useOutletContext } from "react-router-dom";
import { SecurityCard } from "../components/SecurityCard";
import { LoginHistoryCard } from "../components/LoginHistoryCard";
import type { SettingsOutletContext } from "../SettingsPage";

export const SecurityTab: React.FC = () => {
  const { i18n } = useTranslation();

  // Reuse the shared state from SettingsPage so we don't mount a second
  // useLoginHistory / usePasswordForm / useSettingsForm instance here.
  // This removes the duplicate GET /users/me/login-history request and
  // keeps password-form state alive across tab switches.
  const { settings, loginHistory, passwordForm } =
    useOutletContext<SettingsOutletContext>();

  const inputClass =
    "w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800/80 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition";

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      {settings.message && (
        <div
          className={`flex items-center gap-2 rounded-xl border p-3.5 text-xs font-semibold ${
            settings.message.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
              : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300"
          }`}
        >
          {settings.message.text}
        </div>
      )}

      <SecurityCard
        password={passwordForm.password}
        showPassword={passwordForm.showPassword}
        saving={passwordForm.saving}
        canUpdatePassword={passwordForm.canUpdatePassword}
        passwordRules={passwordForm.passwordRules}
        inputClass={inputClass}
        onToggleShow={passwordForm.toggleShowPassword}
        onChange={passwordForm.handlePasswordChange}
        onUpdate={() => void passwordForm.handleUpdatePassword()}
      />

      <LoginHistoryCard
        groupedLoginHistory={loginHistory.groupedLoginHistory}
        loginHistory={loginHistory.loginHistory}
        historyLoading={loginHistory.historyLoading}
        expandedDevices={loginHistory.expandedDevices}
        maxPerDevice={loginHistory.MAX_PER_DEVICE}
        language={i18n.language}
        onToggleDevice={loginHistory.toggleDeviceExpanded}
      />
    </motion.div>
  );
};
