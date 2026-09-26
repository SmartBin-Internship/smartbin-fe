import React from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { CheckCircle2, Eye, EyeOff, Lock } from "lucide-react";
import type { PasswordFieldKey } from "../utils/passwordRules";

interface SecurityCardProps {
  password: { current: string; newPass: string; confirm: string };
  showPassword: { current: boolean; newPass: boolean; confirm: boolean };
  saving: boolean;
  canUpdatePassword: boolean;
  passwordRules: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasNumber: boolean;
  };
  inputClass: string;
  onToggleShow: (field: PasswordFieldKey) => void;
  onChange: (field: PasswordFieldKey, value: string) => void;
  onUpdate: () => void;
}

export const SecurityCard: React.FC<SecurityCardProps> = ({
  password,
  showPassword,
  saving,
  canUpdatePassword,
  passwordRules,
  inputClass,
  onToggleShow,
  onChange,
  onUpdate,
}) => {
  const { t } = useTranslation();

  const passwordFields: { key: PasswordFieldKey; label: string }[] = [
    { key: "current", label: t("settings.currentPassword") },
    { key: "newPass", label: t("settings.newPassword") },
    { key: "confirm", label: t("settings.confirmPassword") },
  ];

  const ruleItems = [
    {
      ok: passwordRules.minLength,
      label: t("settings.ruleMinLength", {
        defaultValue: "At least 8 characters",
      }),
    },
    {
      ok: passwordRules.hasUpper,
      label: t("settings.ruleUppercase", {
        defaultValue: "At least one uppercase letter (A–Z)",
      }),
    },
    {
      ok: passwordRules.hasLower,
      label: t("settings.ruleLowercase", {
        defaultValue: "At least one lowercase letter (a–z)",
      }),
    },
    {
      ok: passwordRules.hasNumber,
      label: t("settings.ruleNumber", {
        defaultValue: "At least one number (0–9)",
      }),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-[#1E293B]"
    >
      <div className="mb-5 border-b border-slate-100 pb-3 dark:border-slate-700">
        <h2 className="m-0 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
          <Lock className="h-4 w-4 text-emerald-600" />
          {t("settings.securityTitle")}
        </h2>
        <p className="m-0 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {t("settings.securitySubtitle")}
        </p>
      </div>

      <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-600 dark:bg-slate-800/50">
        <p className="m-0 mb-2 text-xs font-bold text-slate-800 dark:text-slate-100">
          {t("settings.passwordRequirements", {
            defaultValue: "Password requirements",
          })}
        </p>
        <p className="m-0 mb-3 text-[11px] text-slate-500 dark:text-slate-400">
          {t("settings.passwordRequirementsDesc", {
            defaultValue: "Your new password must meet all of the following:",
          })}
        </p>
        <ul className="m-0 list-none space-y-1.5 p-0">
          {ruleItems.map((rule) => (
            <li
              key={rule.label}
              className={`flex items-center gap-2 text-[11px] font-medium ${
                rule.ok
                  ? "text-emerald-700 dark:text-emerald-400"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <CheckCircle2
                className={`h-3.5 w-3.5 shrink-0 ${
                  rule.ok ? "opacity-100" : "opacity-30"
                }`}
              />
              {rule.label}
            </li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {passwordFields.map(({ key, label }) => {
          const isFullVisible = showPassword[key];
          return (
            <div key={key}>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {label}
              </label>
              <div className="relative">
                <input
                  type={isFullVisible ? "text" : "password"}
                  autoComplete={
                    key === "current" ? "current-password" : "new-password"
                  }
                  value={password[key]}
                  onChange={(e) => onChange(key, e.target.value)}
                  className={`${inputClass} pr-10 font-mono tracking-wide`}
                  placeholder="••••••••"
                  spellCheck={false}
                />
                <button
                  type="button"
                  onClick={() => onToggleShow(key)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer border-none bg-transparent p-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  title={
                    isFullVisible
                      ? t("settings.hidePassword", {
                          defaultValue: "Hide password",
                        })
                      : t("settings.showPassword", {
                          defaultValue: "Show password",
                        })
                  }
                  aria-label={
                    isFullVisible
                      ? t("settings.hidePassword", {
                          defaultValue: "Hide password",
                        })
                      : t("settings.showPassword", {
                          defaultValue: "Show password",
                        })
                  }
                >
                  {isFullVisible ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {password.newPass.length > 0 &&
        password.confirm.length > 0 &&
        password.newPass !== password.confirm && (
          <p className="m-0 mt-3 text-[11px] font-medium text-rose-600 dark:text-rose-400">
            {t("settings.passwordsDoNotMatch")}
          </p>
        )}

      <div className="mt-6 flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800">
        <button
          type="button"
          onClick={onUpdate}
          disabled={saving || !canUpdatePassword}
          className="cursor-pointer rounded-xl border-none bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? t("settings.updating") : t("settings.updatePassword")}
        </button>
      </div>
    </motion.div>
  );
};
