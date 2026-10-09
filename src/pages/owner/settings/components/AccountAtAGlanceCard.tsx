import React from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Globe,
  Monitor,
  ShieldCheck,
  Smartphone,
  Tablet,
} from "lucide-react";
import type { LoginHistoryItem } from "../../../../types/user";
import { parseDevice } from "../utils/parseDevice";

interface AccountAtAGlanceCardProps {
  latestLogin: LoginHistoryItem | null;
  language: string;
}

export const AccountAtAGlanceCard: React.FC<AccountAtAGlanceCardProps> = ({
  latestLogin,
  language,
}) => {
  const { t } = useTranslation();

  const parsed = latestLogin
    ? parseDevice(latestLogin.userAgent)
    : { label: "", kind: "unknown" as const };

  const DeviceIcon =
    parsed.kind === "mobile"
      ? Smartphone
      : parsed.kind === "tablet"
        ? Tablet
        : parsed.kind === "api"
          ? Globe
          : Monitor;

  const timestamp = latestLogin
    ? new Date(latestLogin.createdAt).toLocaleString(language, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-[#1E293B]">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="m-0 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          {t("settings.accountAtGlance", {
            defaultValue: "Account at a glance",
          })}
        </h3>
        <Link
          to="/owner/settings/security"
          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
        >
          {t("settings.manage", { defaultValue: "Manage" })}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {latestLogin ? (
        <div className="flex items-start gap-3 rounded-xl border border-transparent bg-slate-50 p-3.5 dark:border-slate-700/60 dark:bg-slate-800/50">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-sm dark:bg-slate-700 dark:text-emerald-400">
            <DeviceIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="m-0 truncate text-xs font-bold text-slate-800 dark:text-slate-100">
              {parsed.label}
            </p>
            <p className="m-0 mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
              {t("settings.lastSignIn", { defaultValue: "Signed in" })} ·{" "}
              {timestamp}
            </p>
          </div>
        </div>
      ) : (
        <p className="m-0 rounded-xl bg-slate-50 p-3.5 text-[11px] text-slate-500 dark:bg-slate-800/40 dark:text-slate-400">
          {t("settings.noLoginHistory", {
            defaultValue: "No login history yet.",
          })}
        </p>
      )}
    </div>
  );
};
