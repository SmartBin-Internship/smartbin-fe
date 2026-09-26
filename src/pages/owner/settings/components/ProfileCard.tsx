import React from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import {
  Camera,
  Link as LinkIcon,
  Loader2,
  Mail,
  Phone,
  Trash2,
} from "lucide-react";
import type { User } from "../../../../types/user";

interface ProfileCardProps {
  form: {
    fullName: string;
    email: string;
    phone: string;
    role: string;
    avatar: string;
  };
  user: User | null;
  avatarSrc: string | null;
  profileInitials: string;
  roleLabel: string;
  saving: boolean;
  removingAvatar: boolean;
  showAvatarUrlInput: boolean;
  avatarUrlDraft: string;
  inputClass: string;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onPickFile: () => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveAvatar: () => void;
  onOpenPreview: () => void;
  onOpenAvatarUrlInput: () => void;
  onConfirmAvatarUrl: () => void;
  onCloseAvatarUrlInput: () => void;
  onAvatarUrlDraftChange: (value: string) => void;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({
  form,
  user,
  avatarSrc,
  profileInitials,
  roleLabel,
  saving,
  removingAvatar,
  showAvatarUrlInput,
  avatarUrlDraft,
  inputClass,
  fileInputRef,
  onPickFile,
  onFileChange,
  onRemoveAvatar,
  onOpenPreview,
  onOpenAvatarUrlInput,
  onConfirmAvatarUrl,
  onCloseAvatarUrlInput,
  onAvatarUrlDraftChange,
}) => {
  const { t } = useTranslation();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="sticky top-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-slate-700 dark:bg-[#1E293B]"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={onFileChange}
      />
      <div className="relative h-40 overflow-hidden bg-[linear-gradient(135deg,#064e3b_0%,#047857_52%,#0f766e_100%)] px-6 dark:bg-[linear-gradient(135deg,#022c22_0%,#065f46_55%,#115e59_100%)]">
        <div className="absolute -right-10 -top-16 h-44 w-44 rounded-full border border-white/10" />
        <div className="absolute -right-2 -top-8 h-32 w-32 rounded-full border border-white/10" />
        <div className="absolute inset-x-6 top-5 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-100/80">
          <span>Account profile</span>
          <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 tracking-[0.12em] text-white backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_0_4px_rgba(110,231,183,0.15)]" />
            {t("settings.activeAccount", { defaultValue: "Active" })}
          </span>
        </div>
      </div>
      <div className="flex flex-col items-center px-6 pb-8 text-center">
        <div className="relative -mt-18">
          <button
            type="button"
            onClick={() => {
              if (avatarSrc) onOpenPreview();
            }}
            disabled={!avatarSrc}
            className={`flex h-36 w-36 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-4xl font-bold text-emerald-700 shadow-lg ring-4 ring-white transition dark:bg-emerald-900 dark:text-emerald-200 dark:ring-[#1E293B] ${
              avatarSrc
                ? "cursor-pointer hover:ring-emerald-400/60"
                : "cursor-default"
            }`}
            title={
              avatarSrc
                ? t("settings.viewPhoto", {
                    defaultValue: "View profile photo",
                  })
                : undefined
            }
          >
            {avatarSrc ? (
              <img
                key={avatarSrc}
                src={avatarSrc}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              profileInitials
            )}
          </button>
          <button
            type="button"
            onClick={onPickFile}
            disabled={saving}
            className="absolute bottom-0 right-0 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-emerald-600 text-white shadow-md transition hover:bg-emerald-700 disabled:opacity-50 dark:border-[#1E293B]"
            title={t("settings.uploadPhoto", {
              defaultValue: "Upload from computer",
            })}
          >
            <Camera className="h-5 w-5" />
          </button>
        </div>

        {avatarSrc && (
          <button
            type="button"
            onClick={onRemoveAvatar}
            disabled={saving || removingAvatar}
            className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-none bg-transparent px-2 py-1 text-[11px] font-semibold text-rose-600 transition hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-950/30 dark:hover:text-rose-300"
          >
            {removingAvatar ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Trash2 className="h-3 w-3" />
            )}
            {t("settings.removePhoto", { defaultValue: "Remove photo" })}
          </button>
        )}

        <h2 className="m-0 mt-4 max-w-full truncate text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {form.fullName || user?.name || "Owner"}
        </h2>
        <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-emerald-600 shadow-[0_0_12px_rgba(16,185,129,0.2)] backdrop-blur-md dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-400">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
          </span>
          <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent dark:from-emerald-400 dark:to-teal-300">
            {roleLabel}
          </span>
        </div>
        <div className="mt-6 w-full divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-slate-50/70 text-left dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-800/40">
          <div className="flex items-center gap-3 px-3.5 py-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-sm dark:bg-slate-700 dark:text-emerald-400">
              <Mail className="h-4 w-4" />
            </span>
            <span className="min-w-0 truncate text-xs font-medium text-slate-600 dark:text-slate-300">
              {form.email || "—"}
            </span>
          </div>
          {form.phone ? (
            <div className="flex items-center gap-3 px-3.5 py-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-sm dark:bg-slate-700 dark:text-emerald-400">
                <Phone className="h-4 w-4" />
              </span>
              <span className="truncate text-xs font-medium text-slate-600 dark:text-slate-300">
                {form.phone}
              </span>
            </div>
          ) : null}
        </div>
        <div className="mt-5 flex w-full flex-col gap-2">
          <button
            type="button"
            onClick={onPickFile}
            disabled={saving}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Camera className="h-3.5 w-3.5" />
            {t("settings.uploadPhoto", {
              defaultValue: "Upload from computer",
            })}
          </button>
          <button
            type="button"
            onClick={onOpenAvatarUrlInput}
            disabled={saving}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-transparent px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-emerald-400 hover:text-emerald-700 disabled:opacity-50 dark:border-slate-600 dark:text-slate-300 dark:hover:border-emerald-600 dark:hover:text-emerald-400"
          >
            <LinkIcon className="h-3.5 w-3.5" />
            {t("settings.useImageUrl", {
              defaultValue: "Or use image URL",
            })}
          </button>
        </div>
        {showAvatarUrlInput && (
          <div className="mt-4 w-full space-y-2 text-left">
            <input
              type="url"
              value={avatarUrlDraft}
              onChange={(e) => onAvatarUrlDraftChange(e.target.value)}
              placeholder="https://..."
              className={inputClass}
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onConfirmAvatarUrl}
                className="flex-1 cursor-pointer rounded-lg border-none bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                {t("common.apply", { defaultValue: "Apply" })}
              </button>
              <button
                type="button"
                onClick={onCloseAvatarUrlInput}
                className="cursor-pointer rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-xs font-semibold text-slate-600 dark:border-slate-600 dark:text-slate-300"
              >
                {t("common.cancel", { defaultValue: "Cancel" })}
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};
