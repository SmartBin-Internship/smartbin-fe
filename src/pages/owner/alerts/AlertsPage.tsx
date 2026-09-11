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
  ExternalLink,
  Loader2,
  X,
} from "lucide-react";
import { alertService } from "../../../services/alert.service";
import type { Alert } from "../../../types/alert";
import { useUser } from "../../../contexts/UserContext";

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

const mapBackendType = (alert: Alert): UiType => {
  if (alert.type === "bin_offline") return "offline";
  if (alert.severity === "critical") return "critical";
  if (alert.severity === "high") return "warning";
  if (alert.severity === "medium" || alert.severity === "low") return "info";
  if (alert.type === "bin_full" || alert.type === "sensor_fault")
    return "critical";
  if (alert.type === "bin_warning" || alert.type === "battery_low")
    return "warning";
  return "info";
};

const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );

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

const bodyOnly = (message: string, binName: string): string => {
  let text = (message || "").trim();
  if (!text) return "—";
  if (!binName || binName === "—") return text;

  const escaped = binName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  text = text
    .replace(new RegExp(`Bin\\s+"${escaped}"\\s+is\\s+`, "i"), "")
    .replace(new RegExp(`bin\\s+"${escaped}"`, "gi"), "")
    .replace(new RegExp(`"${escaped}"`, "g"), "")
    .replace(/^Your maintenance request for\s+/i, "")
    .replace(/^for this bin\s+/i, "")
    .replace(/^[-—–:\s]+/, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  if (!text) return (message || "").trim() || "—";
  return text.charAt(0).toUpperCase() + text.slice(1);
};

const resolveBinLabel = (alert: Alert): string => {
  const name = alert.bin?.name?.trim();
  if (name) return name;
  if (alert.binId) {
    return isUuid(alert.binId) ? `${alert.binId.slice(0, 8)}…` : alert.binId;
  }
  return "—";
};

const cardHover = {
  whileHover: { y: -3, scale: 1.01 },
  whileTap: { scale: 0.995 },
  transition: { type: "spring" as const, stiffness: 320, damping: 24 },
};

function dismissedKey(userId?: string | null) {
  return userId
    ? `smartbin_dismissed_alerts_${userId}`
    : "smartbin_dismissed_alerts_guest";
}

function loadDismissed(userId?: string | null): Set<string> {
  try {
    const raw = localStorage.getItem(dismissedKey(userId));
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as string[];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function saveDismissed(ids: Set<string>, userId?: string | null) {
  try {
    localStorage.setItem(dismissedKey(userId), JSON.stringify([...ids]));
  } catch {
    // ignore
  }
}

export const AlertsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user } = useUser();

  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [dismissed, setDismissed] = useState<Set<string>>(() =>
    loadDismissed(user?.id),
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<
    "all" | "unread" | "critical" | "offline"
  >("all");
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  useEffect(() => {
    setDismissed(loadDismissed(user?.id));
  }, [user?.id]);

  const fetchAlerts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await alertService.getAll();
      setAlerts(data);
    } catch (err: unknown) {
      console.error(err);
      const message =
        err &&
        typeof err === "object" &&
        "response" in err &&
        (err as { response?: { data?: { message?: string } } }).response?.data
          ?.message;
      setError(
        (typeof message === "string" && message) ||
          t("alerts.loadFailed", { defaultValue: "Failed to load alerts" }),
      );
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void fetchAlerts();
  }, [fetchAlerts]);

  const visibleAlerts = alerts.filter((a) => !dismissed.has(a.id));

  const filtered = visibleAlerts.filter((a) => {
    const uiType = mapBackendType(a);
    if (filter === "unread") return !a.isResolved;
    if (filter === "critical") return uiType === "critical";
    if (filter === "offline") return uiType === "offline";
    return true;
  });

  const unresolvedCount = visibleAlerts.filter((a) => !a.isResolved).length;
  const offlineCount = visibleAlerts.filter(
    (a) => mapBackendType(a) === "offline",
  ).length;
  const criticalCount = visibleAlerts.filter(
    (a) => mapBackendType(a) === "critical",
  ).length;

  const filterLabel = (f: typeof filter) => {
    if (f === "all") return t("common.all");
    if (f === "unread") return t("common.unread");
    if (f === "critical") return t("common.critical");
    return t("common.offline");
  };

  const handleClear = async (alert: Alert) => {
    if (alert.isResolved) {
      setDismissed((prev) => {
        const next = new Set(prev);
        next.add(alert.id);
        saveDismissed(next, user?.id);
        return next;
      });
      return;
    }

    const confirmed = window.confirm(
      t("alerts.confirmResolve", {
        defaultValue:
          "Clear this alert? It will be removed from your unread list and notifications.",
      }),
    );
    if (!confirmed) return;

    try {
      setResolvingId(alert.id);
      await alertService.resolve(alert.id);
      setAlerts((prev) =>
        prev.map((a) =>
          a.id === alert.id
            ? { ...a, isResolved: true, resolvedAt: new Date().toISOString() }
            : a,
        ),
      );
      setDismissed((prev) => {
        const next = new Set(prev);
        next.add(alert.id);
        saveDismissed(next, user?.id);
        return next;
      });
      window.dispatchEvent(new Event("alerts-updated"));
    } catch (err) {
      console.error("Failed to clear alert", err);
      await fetchAlerts();
    } finally {
      setResolvingId(null);
    }
  };

  return (
    <motion.div
      className="space-y-5 text-left"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
    >
      <div>
        <h1 className="m-0 text-lg font-bold text-slate-900 dark:text-slate-100 sm:text-xl">
          {t("alerts.title")}
        </h1>
        <p className="m-0 mt-1 text-xs text-slate-500 dark:text-slate-400">
          {t("alerts.subtitle")}
        </p>
      </div>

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
            value: visibleAlerts.length,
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
              transition={{ ...cardHover.transition, delay: i * 0.04 }}
              whileHover={cardHover.whileHover}
              whileTap={cardHover.whileTap}
              className="flex cursor-default items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-slate-700 dark:bg-[#1E293B]"
            >
              <div>
                <p
                  className={`m-0 text-[11px] font-semibold uppercase tracking-wider ${s.text}`}
                >
                  {s.label}
                </p>
                <p className="m-0 mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {s.value}
                </p>
              </div>
              <div className={`rounded-xl p-2.5 ${s.bg}`}>
                <Icon className={`h-5 w-5 ${s.text}`} />
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", "unread", "critical", "offline"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`cursor-pointer rounded-full border-none px-3.5 py-1.5 text-xs font-semibold transition active:scale-[0.97] ${
              filter === f
                ? "bg-emerald-700 text-white shadow-sm dark:bg-emerald-600"
                : "bg-white text-slate-600 hover:bg-slate-50 dark:bg-[#1E293B] dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            {filterLabel(f)}
          </button>
        ))}
      </div>

      {loading && (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500 dark:text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin" /> {t("common.loading")}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-900/20 dark:text-rose-300">
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-3">
          {filtered.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-200 py-12 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              {t("alerts.noAlerts")}
            </div>
          )}

          {filtered.map((alert, i) => {
            const uiType = mapBackendType(alert);
            const cfg = typeConfig[uiType];
            const AlertIcon = cfg.icon;
            const canOpenBin = isUuid(alert.binId);
            const binName = resolveBinLabel(alert);
            const msg = bodyOnly(alert.message, binName);

            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  ...cardHover.transition,
                  delay: Math.min(i * 0.03, 0.25),
                }}
                whileHover={cardHover.whileHover}
                whileTap={cardHover.whileTap}
                className={`flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 border-l-4 ${cfg.accentBorder} bg-white p-4 shadow-sm transition duration-300 ease-out hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-700 dark:bg-[#1E293B] sm:flex-row sm:items-center`}
              >
                <div className="flex min-w-0 flex-1 items-start gap-3.5">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${cfg.iconBg}`}
                  >
                    <AlertIcon className="h-4 w-4" />
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${cfg.badge}`}
                      >
                        {t(cfg.labelKey)}
                      </span>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {formatTime(alert.triggeredAt, i18n.language)}
                      </span>
                      {!alert.isResolved && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-bold uppercase text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400">
                          {t("alerts.new")}
                        </span>
                      )}
                    </div>

                    <p className="m-0 text-sm leading-snug text-slate-800 dark:text-slate-100">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {binName}
                      </span>
                      <span className="font-semibold text-slate-500 dark:text-slate-400">
                        {": "}
                      </span>
                      <span className="font-semibold">{msg}</span>
                    </p>
                  </div>
                </div>

                {/* View Bin (left) · X clear (right) */}
                <div className="flex shrink-0 items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-700 sm:border-t-0 sm:pt-0">
                  <button
                    type="button"
                    disabled={!canOpenBin}
                    title={
                      canOpenBin
                        ? t("alerts.viewBin")
                        : t("alerts.binUnavailable", {
                            defaultValue:
                              "Bin details are unavailable for this alert.",
                          })
                    }
                    onClick={() => {
                      if (canOpenBin) navigate(`/owner/bins/${alert.binId}`);
                    }}
                    className="flex cursor-pointer items-center gap-1.5 rounded-lg border-none bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-emerald-600"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    {t("alerts.viewBin")}
                  </button>

                  <button
                    type="button"
                    disabled={resolvingId === alert.id}
                    onClick={() => void handleClear(alert)}
                    title={t("alerts.clear", { defaultValue: "Clear" })}
                    aria-label={t("alerts.clear", { defaultValue: "Clear" })}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-60 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-rose-800 dark:hover:bg-rose-900/30 dark:hover:text-rose-400"
                  >
                    {resolvingId === alert.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <X className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <p className="m-0 text-[11px] text-slate-400">
        {t("alerts.notice", {
          defaultValue:
            "Clear (X) hides the message from your list. For new alerts it also marks them resolved in notifications.",
        })}
      </p>
    </motion.div>
  );
};
