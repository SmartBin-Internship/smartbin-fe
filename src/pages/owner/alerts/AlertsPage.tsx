import React, {
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
} from "react";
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
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { alertService } from "../../../services/alert.service";
import type { Alert } from "../../../types/alert";
import { useUser } from "../../../contexts/UserContext";

type UiType = keyof typeof typeConfig;

const PAGE_SIZE = 7;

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
  switch (alert.type) {
    case "bin_offline":
      return "offline";
    case "bin_full":
    case "sensor_fault":
    case "damage_reported":
      return "critical";
    case "bin_warning":
    case "battery_low":
      return "warning";
    case "bin_collected":
    case "maintenance_updated":
    case "maintenance_requested":
      return "info";
    default:
      break;
  }
  if (alert.severity === "critical") return "critical";
  if (alert.severity === "high") return "warning";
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

/** Keep full meaning; only drop quoted bin name (already shown as title). */
const detailMessage = (message: string, binName: string): string => {
  let text = (message || "").trim();
  if (!text) return "—";

  if (binName && binName !== "—") {
    const escaped = binName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    text = text
      .replace(new RegExp(`Bin\\s+"${escaped}"`, "gi"), "this bin")
      .replace(new RegExp(`bin\\s+"${escaped}"`, "gi"), "this bin")
      .replace(new RegExp(`"${escaped}"`, "g"), "")
      .replace(/\s{2,}/g, " ")
      .replace(/^[-—–:\s]+/, "")
      .trim();
  }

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

function seenKey(userId?: string | null) {
  return userId
    ? `smartbin_seen_alerts_${userId}`
    : "smartbin_seen_alerts_guest";
}

function loadIdSet(key: string): Set<string> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as string[];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function saveIdSet(key: string, ids: Set<string>) {
  try {
    localStorage.setItem(key, JSON.stringify([...ids]));
  } catch {
    // ignore
  }
}

export const AlertsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user } = useUser();
  const requestIdRef = useRef(0);
  const debounceTimerRef = useRef<number | null>(null);
  const inFlightRef = useRef(false);
  const pendingRefreshRef = useRef(false);

  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [dismissed, setDismissed] = useState<Set<string>>(() =>
    loadIdSet(dismissedKey(user?.id)),
  );
  const [seen, setSeen] = useState<Set<string>>(() =>
    loadIdSet(seenKey(user?.id)),
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<
    "all" | "unread" | "critical" | "warning" | "offline"
  >("all");
  const [page, setPage] = useState(1);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  useEffect(() => {
    setDismissed(loadIdSet(dismissedKey(user?.id)));
    setSeen(loadIdSet(seenKey(user?.id)));
  }, [user?.id]);

  useEffect(() => {
    const onSeen = () => setSeen(loadIdSet(seenKey(user?.id)));
    window.addEventListener("alerts-seen-updated", onSeen);
    return () => window.removeEventListener("alerts-seen-updated", onSeen);
  }, [user?.id]);

  // Reset to page 1 when filter changes
  useEffect(() => {
    setPage(1);
  }, [filter]);

  const markSeen = useCallback(
    (alertId: string) => {
      setSeen((prev) => {
        if (prev.has(alertId)) return prev;
        const next = new Set(prev);
        next.add(alertId);
        saveIdSet(seenKey(user?.id), next);
        return next;
      });
      window.dispatchEvent(new Event("alerts-seen-updated"));
    },
    [user?.id],
  );

  const fetchAlerts = useCallback(
    async (silent = false) => {
      // Already loading — mark dirty and exit (one trailing refresh after current finishes)
      if (inFlightRef.current) {
        pendingRefreshRef.current = true;
        return;
      }

      inFlightRef.current = true;
      pendingRefreshRef.current = false;
      const requestId = ++requestIdRef.current;
      try {
        if (!silent) {
          setLoading(true);
          setError(null);
        }
        const data = await alertService.getAll();
        if (requestId !== requestIdRef.current) return;
        setAlerts(data);
        setError(null);
        setLoading(false);
      } catch (err: unknown) {
        if (requestId !== requestIdRef.current) return;
        console.error(err);
        const message =
          err &&
          typeof err === "object" &&
          "response" in err &&
          (err as { response?: { data?: { message?: string } } }).response?.data
            ?.message;
        if (!silent) {
          setError(
            (typeof message === "string" && message) ||
              t("alerts.loadFailed", {
                defaultValue: "Failed to load alerts",
              }),
          );
        }
        setLoading(false);
      } finally {
        inFlightRef.current = false;
        // Events arrived while we were fetching → one more silent pass
        if (pendingRefreshRef.current) {
          pendingRefreshRef.current = false;
          void fetchAlerts(true);
        }
      }
    },
    [t],
  );

  useEffect(() => {
    void fetchAlerts(false);
  }, [fetchAlerts]);

  // Debounce live refreshes so bursts of alert:created/updated become one fetch
  useEffect(() => {
    const onAlertsUpdated = () => {
      if (debounceTimerRef.current != null) {
        window.clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = window.setTimeout(() => {
        debounceTimerRef.current = null;
        void fetchAlerts(true);
      }, 400);
    };

    window.addEventListener("alerts-updated", onAlertsUpdated);
    return () => {
      window.removeEventListener("alerts-updated", onAlertsUpdated);
      if (debounceTimerRef.current != null) {
        window.clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };
  }, [fetchAlerts]);

  const visibleAlerts = useMemo(
    () => alerts.filter((a) => !dismissed.has(a.id)),
    [alerts, dismissed],
  );

  const filtered = useMemo(() => {
    return visibleAlerts.filter((a) => {
      const uiType = mapBackendType(a);
      if (filter === "unread") return !a.isResolved && !seen.has(a.id);
      if (filter === "critical") return uiType === "critical";
      if (filter === "warning") return uiType === "warning";
      if (filter === "offline") return uiType === "offline";
      return true;
    });
  }, [visibleAlerts, filter, seen]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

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
    if (f === "warning") return t("common.warning");
    return t("common.offline");
  };

  const handleClear = async (alert: Alert) => {
    if (alert.isResolved) {
      setDismissed((prev) => {
        const next = new Set(prev);
        next.add(alert.id);
        saveIdSet(dismissedKey(user?.id), next);
        return next;
      });
      markSeen(alert.id);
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
        saveIdSet(dismissedKey(user?.id), next);
        return next;
      });
      markSeen(alert.id);
      window.dispatchEvent(new Event("alerts-updated"));
    } catch (err) {
      console.error("Failed to clear alert", err);
      await fetchAlerts();
    } finally {
      setResolvingId(null);
    }
  };

  const goPrev = () => setPage((p) => Math.max(1, p - 1));
  const goNext = () => setPage((p) => Math.min(totalPages, p + 1));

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
            accent: "bg-rose-500",
            surface: "from-rose-50/80 dark:from-rose-950/35",
            ring: "hover:border-rose-300 dark:hover:border-rose-700",
          },
          {
            label: t("alerts.binsOffline"),
            value: offlineCount,
            icon: WifiOff,
            text: "text-slate-600 dark:text-slate-300",
            bg: "bg-slate-100 dark:bg-slate-800",
            accent: "bg-slate-400",
            surface: "from-slate-50/90 dark:from-slate-800/80",
            ring: "hover:border-slate-300 dark:hover:border-slate-600",
          },
          {
            label: t("alerts.critical"),
            value: criticalCount,
            icon: BellRing,
            text: "text-amber-600 dark:text-amber-400",
            bg: "bg-amber-100 dark:bg-amber-900/30",
            accent: "bg-amber-500",
            surface: "from-amber-50/80 dark:from-amber-950/35",
            ring: "hover:border-amber-300 dark:hover:border-amber-700",
          },
          {
            label: t("alerts.totalAlerts"),
            value: visibleAlerts.length,
            icon: Info,
            text: "text-blue-600 dark:text-blue-400",
            bg: "bg-blue-100 dark:bg-blue-900/30",
            accent: "bg-blue-500",
            surface: "from-blue-50/80 dark:from-blue-950/35",
            ring: "hover:border-blue-300 dark:hover:border-blue-700",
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
              className={`relative min-h-[116px] cursor-default overflow-hidden rounded-2xl border border-slate-200/90 bg-gradient-to-br ${s.surface} via-white to-white p-3.5 shadow-sm transition-all duration-300 ease-out hover:shadow-lg ${s.ring} dark:border-slate-700 dark:via-[#1E293B] dark:to-[#1E293B]`}
            >
              <div className={`absolute inset-x-0 top-0 h-1 ${s.accent}`} />
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p
                    className={`m-0 truncate text-sm font-bold uppercase tracking-[0.14em] ${s.text}`}
                  >
                    {s.label}
                  </p>
                  <p className="m-0 mt-1.5 text-4xl font-extrabold leading-none tabular-nums tracking-tight text-slate-900 dark:text-slate-50">
                    {s.value}
                  </p>
                </div>
                <div className={`shrink-0 rounded-lg p-2 shadow-sm ${s.bg}`}>
                  <Icon className={`h-3.5 w-3.5 ${s.text}`} />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", "unread", "critical", "warning", "offline"] as const).map(
          (f) => (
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
          ),
        )}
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
        <>
          <div className="space-y-3">
            {pageItems.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-200 py-12 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                {t("alerts.noAlerts")}
              </div>
            )}

            {pageItems.map((alert, i) => {
              const uiType = mapBackendType(alert);
              const cfg = typeConfig[uiType];
              const AlertIcon = cfg.icon;
              const canOpenBin = isUuid(alert.binId);
              const binName = resolveBinLabel(alert);
              const msg = detailMessage(alert.message, binName);
              const isNew = !alert.isResolved && !seen.has(alert.id);

              return (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    ...cardHover.transition,
                    delay: Math.min(i * 0.03, 0.25),
                  }}
                  onClick={() => {
                    markSeen(alert.id);
                    if (canOpenBin) navigate(`/owner/bins/${alert.binId}`);
                  }}
                  className={`flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 border-l-4 ${cfg.accentBorder} bg-white p-4 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-[#1E293B] dark:hover:bg-slate-800 sm:flex-row sm:items-center ${canOpenBin ? "cursor-pointer" : ""}`}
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
                        {isNew && (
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
                        <span className="font-medium">{msg}</span>
                      </p>
                    </div>
                  </div>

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
                      onClick={(e) => {
                        e.stopPropagation();
                        markSeen(alert.id);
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
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleClear(alert);
                      }}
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

          {filtered.length > 0 && (
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={goPrev}
                disabled={safePage <= 1}
                aria-label={t("common.previous", { defaultValue: "Previous" })}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPage(n)}
                  className={`flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-lg border-none px-2 text-xs font-semibold transition ${
                    n === safePage
                      ? "bg-emerald-700 text-white shadow-sm dark:bg-emerald-600"
                      : "bg-white text-slate-600 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  }`}
                >
                  {n}
                </button>
              ))}

              <button
                type="button"
                onClick={goNext}
                disabled={safePage >= totalPages}
                aria-label={t("common.next", { defaultValue: "Next" })}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </motion.div>
  );
};
