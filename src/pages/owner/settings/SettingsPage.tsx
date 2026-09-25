import React from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useSettingsForm } from "./hooks/useSettingsForm";
import { usePasswordForm } from "./hooks/usePasswordForm";
import { useLoginHistory } from "./hooks/useLoginHistory";
import { ProfileCard } from "./components/ProfileCard.tsx";
import { PersonalInfoCard } from "./components/PersonalInfoCard";
import { NotificationPrefsCard } from "./components/NotificationPrefsCard";
import { DashboardPrefsCard } from "./components/DashboardPrefsCard";
import { SecurityCard } from "./components/SecurityCard";
import { LoginHistoryCard } from "./components/LoginHistoryCard";
import { AvatarPreviewModal } from "./components/AvatarPreviewModal";

export const SettingsPage: React.FC = () => {
  const { t, i18n } = useTranslation();

  const settings = useSettingsForm();
  const passwordForm = usePasswordForm({ setMessage: settings.setMessage });
  const loginHistory = useLoginHistory();

  const inputClass =
    "w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800/80 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition";
  const disabledInputClass =
    "w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/40 px-3.5 py-2.5 text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed select-none";

  const roleLabel =
    settings.form.role
      ?.replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase()) || "Owner";
  const profileInitials = (
    settings.form.fullName ||
    settings.user?.name ||
    "Owner"
  )
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <motion.div
      className="space-y-6 text-left"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
    >
      <div>
        <h1 className="m-0 text-xl font-bold text-slate-900 dark:text-slate-100 sm:text-2xl">
          {t("settings.title")}
        </h1>
        <p className="m-0 mt-1 text-xs text-slate-500 dark:text-slate-400">
          {t("settings.subtitle")}
        </p>
      </div>

      {settings.message && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex items-center gap-2 rounded-xl border p-3.5 text-xs font-semibold shadow-xs ${
            settings.message.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
              : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300"
          }`}
        >
          {settings.message.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{settings.message.text}</span>
        </motion.div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <aside className="xl:col-span-4">
          <ProfileCard
            form={settings.form}
            user={settings.user}
            avatarSrc={settings.avatarSrc}
            profileInitials={profileInitials}
            roleLabel={roleLabel}
            saving={settings.saving}
            removingAvatar={settings.removingAvatar}
            showAvatarUrlInput={settings.showAvatarUrlInput}
            avatarUrlDraft={settings.avatarUrlDraft}
            inputClass={inputClass}
            fileInputRef={settings.fileInputRef}
            onPickFile={settings.handlePickFile}
            onFileChange={settings.handleFileChange}
            onRemoveAvatar={() => void settings.handleRemoveAvatar()}
            onOpenPreview={() => settings.setPreviewOpen(true)}
            onOpenAvatarUrlInput={settings.handleOpenAvatarUrlInput}
            onConfirmAvatarUrl={settings.handleConfirmAvatarUrl}
            onCloseAvatarUrlInput={settings.handleCloseAvatarUrlInput}
            onAvatarUrlDraftChange={settings.setAvatarUrlDraft}
          />
        </aside>

        <div className="space-y-6 xl:col-span-8">
          <PersonalInfoCard
            form={settings.form}
            setForm={settings.setForm}
            isDirty={settings.isDirty}
            saving={settings.saving}
            inputClass={inputClass}
            disabledInputClass={disabledInputClass}
            onDiscard={settings.resetForm}
            onSave={() => void settings.handleSaveProfile()}
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <NotificationPrefsCard
              notifications={settings.notifications}
              onToggle={settings.toggleNotification}
            />
            <DashboardPrefsCard
              autoRefresh={settings.autoRefresh}
              refreshInterval={settings.refreshInterval}
              onToggleAutoRefresh={settings.toggleAutoRefresh}
              onRefreshIntervalChange={settings.onRefreshIntervalChange}
            />
          </div>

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
        </div>
      </div>

      <AnimatePresence>
        {settings.previewOpen && settings.avatarSrc && (
          <AvatarPreviewModal
            avatarSrc={settings.avatarSrc}
            fullName={settings.form.fullName || settings.user?.name || "Owner"}
            email={settings.form.email}
            onClose={() => settings.setPreviewOpen(false)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};
