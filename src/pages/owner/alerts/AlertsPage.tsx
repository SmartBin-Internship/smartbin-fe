import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import {
  AlertCircle,
  BellRing,
  WifiOff,
  Info,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { alertService } from "../../../services/alert.service";
import type { Alert } from "../../../types/alert";

// Map backend enum values to consistent UI display types
const mapBackendType = (type: Alert["type"]): UiType => {
  if (type === "bin_full") return "critical";
  if (type === "bin_warning") return "warning";
  if (type === "bin_offline") return "offline";
  return "info";
};

type UiType = keyof typeof typeConfig;

const typeConfig = {
  critical: {
    labelKey: "common.critical",
    accentBorder: "border-l-rose-500",
    iconBg: "bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-400",
    badge: "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300",
    icon: AlertTriangle,
  },
  warning: {
    labelKey: "common.warning",
    accentBorder: "border-l-amber-500",
    iconBg:
      "bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400",
    badge:
      "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
    icon: AlertCircle,
  },
  offline: {
    labelKey: "common.offline",
    accentBorder: "border-l-slate-400 dark:border-l-slate-500",
    iconBg: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
    badge: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    icon: WifiOff,
  },
  info: {
    labelKey: "common.info",
    accentBorder: "border-l-blue-500",
    iconBg: "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400",
    badge: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    icon: Info,
  },
} as const;

// Validate UUID format for safe navigation
const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );

// Localize date formatting based on user's selected language
const formatTime = (iso: string, language: string) => {
  try {
    return new Date(iso).toLocaleString(language, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
};

const cardHover = {
  whileHover: { y: -4, scale: 1.02 },
  whileTap: { scale: 0.98 },
  transition: { type: "spring" as const, stiffness: 320, damping: 22 },
};

export const AlertsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<
    "all" | "unread" | "critical" | "offline"
  >("all");

  // Wrap fetch in useCallback to satisfy exhaustive-deps lint rule
  const fetchAlerts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await alertService.getAll();
      setAlerts(data);
    } catch (err: any) {
      console.error(err);
      setError(
        err?.response?.data?.message ||
          t("alerts.loadFailed", { defaultValue: "Failed to load alerts" }),
      );
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  // Filter using mapped UI types for consistency with stats counters
  const filtered = alerts.filter((a) => {
    const uiType = mapBackendType(a.type);
    if (filter === "unread") return !a.isResolved;
    if (filter === "critical") return uiType === "critical";
    if (filter === "offline") return uiType === "offline";
    return true;
  });

  // Calculate stats using mapped UI types
  const unresolvedCount = alerts.filter((a) => !a.isResolved).length;
  const offlineCount = alerts.filter(
    (a) => mapBackendType(a.type) === "offline",
  ).length;
  const criticalCount = alerts.filter(
    (a) => mapBackendType(a.type) === "critical",
  ).length;

  const filterLabel = (f: typeof filter) => {
    if (f === "all") return t("common.all");
    if (f === "unread") return t("common.unread");
    if (f === "critical") return t("common.critical");
    return t("common.offline");
  };

  const handleResolve = async (alertId: string) => {
    const confirmed = window.confirm(
      t("alerts.confirmResolve", {
        defaultValue: "Are you sure you want to resolve this alert?",
      }),
    );
    if (!confirmed) return;

    try {
      await alertService.resolve(alertId);
      await fetchAlerts();
      window.dispatchEvent(new Event("alerts-updated"));
    } catch (err) {
      console.error("Failed to resolve alert", err);
    }
  };

  return (
    <motion.div
      className="space-y-6 text-left"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
    >
      {/* Header */}
      <div>
        <h1 className="m-0 text-lg font-bold text-slate-900 dark:text-slate-100 sm:text-xl">
          {t("alerts.title")}
        </h1>
        <p className="m-0 mt-1 text-xs text-slate-500 dark:text-slate-400">
          {t("alerts.subtitle")}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: t("alerts.unresolved"),
            value: unresolvedCount,
            icon: AlertCircle,
            text: "text-rose-600 dark:text-rose-400",
            bg: "bg-rose-100 dark:bg-rose-900/30",
          },
          {
            label: t("alerts.binsOffline"),
            value: offlineCount,
            icon: WifiOff,
            text: "text-slate-600 dark:text-slate-300",
            bg: "bg-slate-100 dark:bg-slate-800",
          },
          {
            label: t("alerts.critical"),
            value: criticalCount,
            icon: BellRing,
            text: "text-amber-600 dark:text-amber-400",
            bg: "bg-amber-100 dark:bg-amber-900/30",
          },
          {
            label: t("alerts.totalAlerts"),
            value: alerts.length,
            icon: Info,
            text: "text-blue-600 dark:text-blue-400",
            bg: "bg-blue-100 dark:bg-blue-900/30",
          },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              {...cardHover}
              transition={{ ...cardHover.transition, delay: i * 0.05 }}
              className="flex cursor-default items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-[#1E293B]"
            >
              <div>
                <p
                  className={`text-xs font-semibold uppercase tracking-wider ${s.text}`}
                >
                  {s.label}
                </p>
                <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {s.value}
                </p>
              </div>
              <div className={`rounded-lg p-2 ${s.bg}`}>
                <Icon className={`h-5 w-5 ${s.text}`} />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {(["all", "unread", "critical", "offline"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`cursor-pointer rounded-full border-none px-3.5 py-1.5 text-xs font-semibold transition active:scale-[0.97] ${
              filter === f
                ? "bg-emerald-700 text-white dark:bg-emerald-600"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#1E293B] dark:text-slate-300"
            }`}
          >
            {filterLabel(f)}
          </button>
        ))}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="py-12 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> {t("common.loading")}
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-900/20 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Alert List */}
      {!loading && !error && (
        <div className="space-y-3">
          {filtered.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-200 py-12 text-center text-sm text-slate-500 dark:border-slate-700">
              {t("alerts.noAlerts")}
            </div>
          )}
          {filtered.map((alert, i) => {
            const uiType = mapBackendType(alert.type);
            const cfg = typeConfig[uiType];
            const AlertIcon = cfg.icon;
            const canOpenBin = isUuid(alert.binId);
            const binName = alert.bin?.name || alert.binId;

            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className={`flex flex-col justify-between gap-4 rounded-xl border border-slate-200 border-l-4 ${cfg.accentBorder} bg-white p-4 shadow-sm transition hover:shadow-md dark:border-slate-700 dark:bg-[#1E293B] sm:flex-row sm:items-center`}
              >
                <div className="flex flex-1 items-start gap-3.5">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${cfg.iconBg}`}
                  >
                    <AlertIcon className="h-4 w-4" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${cfg.badge}`}
                      >
                        {t(cfg.labelKey)}
                      </span>
                      {/* Pass language to formatter for localization */}
                      <span className="text-[11px] font-medium text-slate-400">
                        {formatTime(alert.triggeredAt, i18n.language)}
                      </span>
                      {!alert.isResolved && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400">
                          {t("alerts.new")}
                        </span>
                      )}
                    </div>
                    <p className="m-0 text-sm font-bold text-slate-800 dark:text-slate-100">
                      <span className="text-slate-500 dark:text-slate-400">
                        {binName}
                      </span>
                      {" — "}
                      {alert.message}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-700 sm:border-t-0 sm:pt-0">
                  {!alert.isResolved && (
                    <button
                      type="button"
                      onClick={() => handleResolve(alert.id)}
                      className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-slate-400" />
                      {t("alerts.resolve", { defaultValue: "Resolve" })}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!canOpenBin}
                    title={
                      canOpenBin ? t("alerts.viewBin") : t("alerts.notice")
                    }
                    onClick={() => {
                      if (canOpenBin) navigate(`/owner/bins/${alert.binId}`);
                    }}
                    className="flex cursor-pointer items-center gap-1.5 rounded-lg border-none bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-emerald-600"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    {t("alerts.viewBin")}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
      <p className="m-0 text-[11px] text-slate-400">{t("alerts.notice")}</p>
    </motion.div>
  );
};
