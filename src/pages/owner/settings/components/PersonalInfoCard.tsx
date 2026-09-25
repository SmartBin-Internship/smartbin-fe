import React from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Loader2, Save } from "lucide-react";

interface PersonalInfoCardProps {
  form: {
    fullName: string;
    email: string;
    phone: string;
    role: string;
    avatar: string;
  };
  setForm: React.Dispatch<
    React.SetStateAction<{
      fullName: string;
      email: string;
      phone: string;
      role: string;
      avatar: string;
    }>
  >;
  isDirty: boolean;
  saving: boolean;
  inputClass: string;
  disabledInputClass: string;
  onDiscard: () => void;
  onSave: () => void;
}

export const PersonalInfoCard: React.FC<PersonalInfoCardProps> = ({
  form,
  setForm,
  isDirty,
  saving,
  inputClass,
  disabledInputClass,
  onDiscard,
  onSave,
}) => {
  const { t } = useTranslation();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-[#1E293B]"
    >
      <div className="mb-5 border-b border-slate-100 pb-3 dark:border-slate-700">
        <h2 className="m-0 text-sm font-bold text-slate-800 dark:text-slate-100">
          {t("settings.personalInfo", {
            defaultValue: "Personal information",
          })}
        </h2>
        <p className="m-0 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {t("settings.personalInfoDesc", {
            defaultValue: "Update your name and contact details.",
          })}
        </p>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            {t("settings.fullName")}
          </label>
          <input
            type="text"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            {t("settings.role")}
          </label>
          <input
            type="text"
            value={form.role}
            disabled
            className={disabledInputClass}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            {t("settings.emailAddress")}
          </label>
          <input
            type="email"
            value={form.email}
            disabled
            className={disabledInputClass}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            {t("settings.phoneNumber")}
          </label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-700">
        <button
          type="button"
          onClick={onDiscard}
          disabled={saving || !isDirty}
          className="cursor-pointer rounded-xl border border-slate-200 bg-transparent px-5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          {t("settings.discardChanges", {
            defaultValue: "Discard changes",
          })}
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={saving || !isDirty}
          className="flex cursor-pointer items-center gap-1.5 rounded-xl border-none bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          {saving ? t("settings.saving") : t("settings.saveChanges")}
        </button>
      </div>
    </motion.div>
  );
};
