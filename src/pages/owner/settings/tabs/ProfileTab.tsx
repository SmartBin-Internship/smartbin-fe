import React from "react";
import { useTranslation } from "react-i18next";
import { useOutletContext } from "react-router-dom";
import { ProfileCard } from "../components/ProfileCard";
import { PersonalInfoCard } from "../components/PersonalInfoCard";
import { AvatarPreviewModal } from "../components/AvatarPreviewModal";
import { AccountAtAGlanceCard } from "../components/AccountAtAGlanceCard";
import { motion, AnimatePresence } from "framer-motion";
import type { SettingsOutletContext } from "../SettingsPage";

export const ProfileTab: React.FC = () => {
  const { i18n } = useTranslation();

  //  Both the form draft and the "latest successful login" come from
  //    SettingsPage, which stays mounted across tab switches (no new file).
  const { settings, latestSuccessfulLogin } =
    useOutletContext<SettingsOutletContext>();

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

          {/* Finding 1: only a successful login reaches this card. */}
          <AccountAtAGlanceCard
            latestLogin={latestSuccessfulLogin}
            language={i18n.language}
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
