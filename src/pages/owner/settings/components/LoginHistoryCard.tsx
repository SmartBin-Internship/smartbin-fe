import React from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Globe, Monitor, Smartphone, Tablet } from "lucide-react";
import type { LoginHistoryItem } from "../../../../types/user";
import type { GroupedLogin } from "../hooks/useLoginHistory";
import { formatLoginTime } from "../utils/formatLoginTime";

interface LoginHistoryCardProps {
  groupedLoginHistory: GroupedLogin[];
  loginHistory: LoginHistoryItem[];
  historyLoading: boolean;
  expandedDevices: Set<string>;
  maxPerDevice: number;
  language: string;
  onToggleDevice: (key: string) => void;
}

export const LoginHistoryCard: React.FC<LoginHistoryCardProps> = ({
  groupedLoginHistory,
  loginHistory,
  historyLoading,
  expandedDevices,
  maxPerDevice,
  language,
  onToggleDevice,
}) => {
  const { t } = useTranslation();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-[#1E293B]"
    >
      <div className="mb-5 border-b border-slate-100 pb-3 dark:border-slate-700">
        <h3 className="m-0 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
          <Globe className="h-4 w-4 text-emerald-600" />
          {t("settings.loginHistory", {
            defaultValue: "Recent login activity",
          })}
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {t("settings.loginHistoryDesc", {
            defaultValue: "Recent sign-ins on this account.",
          })}
        </p>
      </div>

      {historyLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="animate-pulse rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50"
            >
              <div className="h-3.5 w-40 rounded bg-slate-200 dark:bg-slate-700" />
              <div className="mt-2 h-3 w-56 rounded bg-slate-200 dark:bg-slate-700" />
            </div>
          ))}
        </div>
      ) : loginHistory.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center dark:border-slate-700">
          <Monitor className="mx-auto mb-2 h-8 w-8 text-slate-300 dark:text-slate-600" />
          <p className="m-0 text-xs font-medium text-slate-500 dark:text-slate-400">
            {t("settings.noLoginHistory", {
              defaultValue: "No login history yet.",
            })}
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {groupedLoginHistory.map((group) => {
            const isExpanded = expandedDevices.has(group.key);
            const hasMore = group.entries.length > maxPerDevice;
            const visibleEntries = isExpanded
              ? group.entries
              : group.entries.slice(0, maxPerDevice);
            const showHeader = group.entries.length > 1;

            return (
              <li key={group.key} className="space-y-2">
                {showHeader && (
                  <div className="flex items-center justify-between gap-3 px-1">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {group.kind === "mobile" ? (
                          <Smartphone className="h-3.5 w-3.5" />
                        ) : group.kind === "tablet" ? (
                          <Tablet className="h-3.5 w-3.5" />
                        ) : group.kind === "api" ? (
                          <Globe className="h-3.5 w-3.5" />
                        ) : (
                          <Monitor className="h-3.5 w-3.5" />
                        )}
                      </span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                        {group.label}
                      </span>
                    </div>
                    {hasMore ? (
                      <button
                        type="button"
                        onClick={() => onToggleDevice(group.key)}
                        aria-expanded={isExpanded}
                        className="cursor-pointer rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600 transition hover:bg-emerald-100 hover:text-emerald-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-emerald-900/40 dark:hover:text-emerald-300"
                      >
                        {isExpanded
                          ? "Show less"
                          : `${group.total} sign-ins · Show all`}
                      </button>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {group.total} sign-ins
                      </span>
                    )}
                  </div>
                )}

                {visibleEntries.map((row) => {
                  const isSuccess = row.success;
                  return (
                    <div
                      key={row.id}
                      className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm transition hover:border-emerald-200 dark:border-slate-700 dark:bg-[#1E293B] dark:hover:border-emerald-800"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <div
                          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                            isSuccess
                              ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
                              : "bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400"
                          }`}
                        >
                          {group.kind === "mobile" ? (
                            <Smartphone className="h-4 w-4" />
                          ) : group.kind === "tablet" ? (
                            <Tablet className="h-4 w-4" />
                          ) : group.kind === "api" ? (
                            <Globe className="h-4 w-4" />
                          ) : (
                            <Monitor className="h-4 w-4" />
                          )}
                        </div>
                        <div className="min-w-0 space-y-0.5">
                          <p className="m-0 truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                            {group.label}
                          </p>
                          <p className="m-0 truncate text-[11px] text-slate-500 dark:text-slate-400">
                            {formatLoginTime(row.createdAt, language)}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                          isSuccess
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                            : "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300"
                        }`}
                      >
                        {isSuccess ? "Success" : "Failed"}
                      </span>
                    </div>
                  );
                })}
              </li>
            );
          })}
        </ul>
      )}
    </motion.div>
  );
};
