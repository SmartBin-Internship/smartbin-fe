import React, { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  Trash2,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  WifiOff,
  ArrowUpRight,
  ArrowRight,
  ArrowDownUp,
  Loader2,
  Clock,
  MapPin,
  Radio,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { OSMMap } from "../../../components/map/OSMMap";
import { binService } from "../../../services/bin.service";
import type { BinCard } from "../../../types/bin";
import {
  getAutoRefresh,
  getRefreshIntervalMinutes,
} from "../../../utils/ownerPrefs";
import { useUser } from "../../../contexts/UserContext";
import { useTheme } from "../../../contexts/themeContext";

const statusConfig = {
  available: {
    labelKey: "common.available",
    icon: CheckCircle2,
    badge:
      "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400",
    bar: "bg-emerald-500",
    border: "border-emerald-300/80 dark:border-emerald-700/60",
    textColor: "text-emerald-600 dark:text-emerald-400",
    iconBg: "bg-emerald-100 dark:bg-emerald-900/30",
    softBg: "bg-emerald-50/70 dark:bg-emerald-950/25",
  },
  warning: {
    labelKey: "common.warning",
    icon: AlertTriangle,
    badge:
      "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400",
    bar: "bg-amber-500",
    border: "border-amber-300 dark:border-amber-700",
    textColor: "text-amber-600 dark:text-amber-400",
    iconBg: "bg-amber-100 dark:bg-amber-900/30",
    softBg: "bg-amber-50 dark:bg-amber-950/30",
  },
  full: {
    labelKey: "common.full",
    icon: AlertCircle,
    badge: "bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-400",
    bar: "bg-rose-500",
    border: "border-rose-300 dark:border-rose-700",
    textColor: "text-rose-600 dark:text-rose-400",
    iconBg: "bg-rose-100 dark:bg-rose-900/30",
    softBg: "bg-rose-50 dark:bg-rose-950/30",
  },
  offline: {
    labelKey: "common.offline",
    icon: WifiOff,
    badge: "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300",
    bar: "bg-slate-400",
    border: "border-slate-300 dark:border-slate-600",
    textColor: "text-slate-500 dark:text-slate-400",
    iconBg: "bg-slate-100 dark:bg-slate-800",
    softBg: "bg-slate-50 dark:bg-slate-800/50",
  },
} as const;

const MAX_ATTENTION = 5;
const cardHover = {
  whileHover: { y: -4, scale: 1.02 },
  whileTap: { scale: 0.98 },
  transition: { type: "spring" as const, stiffness: 320, damping: 22 },
};

function BatteryLevelIcon({
  level,
  size = 16,
}: {
  level: number | null;
  size?: number;
}) {
  const pct = level == null ? 0 : Math.max(0, Math.min(100, level));
  const color =
    level == null
      ? "#94a3b8"
      : pct >= 60
        ? "#22c55e"
        : pct >= 30
          ? "#f59e0b"
          : "#ef4444";
  const fillWidth = (pct / 100) * 13;

  return (
    <svg
      viewBox="0 0 24 16"
      width={size}
      height={Math.round(size * (16 / 24))}
      aria-hidden
      className="shrink-0"
    >
      <rect x="20" y="6" width="2.5" height="4" rx="0.8" fill="#64748b" />
      <rect
        x="2"
        y="2.5"
        width="17"
        height="11"
        rx="2.2"
        fill="#fff"
        stroke="#64748b"
        strokeWidth="2"
      />
      {level != null && pct > 0 && (
        <rect x="4" y="4.5" width={fillWidth} height="7" rx="1" fill={color} />
      )}
    </svg>
  );
}

function LocationRow({ bin }: { bin: BinCard }) {
  return (
    <div className="mt-1.5 flex items-center gap-1">
      <p className="m-0 flex min-w-0 flex-1 items-center gap-1 text-xs text-slate-600 dark:text-slate-300">
        <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        <span className="truncate">{bin.location}</span>
      </p>
    </div>
  );
}

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useUser();
  const { theme } = useTheme();
  const [bins, setBins] = useState<BinCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshError, setRefreshError] = useState("");
  const [sortFillDescending, setSortFillDescending] = useState(true);
  // Collapse state for the Live Telemetry card (default collapsed)
  const [telemetryOpen, setTelemetryOpen] = useState(false);
  const requestIdRef = useRef(0);
  const inFlightRef = useRef(false);
  const pendingRefreshRef = useRef(false);

  const load = useCallback(
    async (silent = false) => {
      if (silent && inFlightRef.current) {
        pendingRefreshRef.current = true;
        return;
      }

      const myId = ++requestIdRef.current;
      inFlightRef.current = true;
      if (silent) pendingRefreshRef.current = false;

      const controller = new AbortController();
      const timeoutMs = silent ? 20_000 : 30_000;
      const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

      try {
        if (!silent) {
          setLoading(true);
          setError("");
          setRefreshError("");
        }

        const cards = await Promise.race([
          binService.getCards(),
          new Promise<never>((_, reject) => {
            const onAbort = () =>
              reject(new Error("Dashboard refresh timeout"));
            controller.signal.addEventListener("abort", onAbort, {
              once: true,
            });
          }),
        ]);

        if (myId !== requestIdRef.current) return;

        setBins(cards);
        setRefreshError("");
        if (!silent) setError("");
      } catch (err: unknown) {
        if (myId !== requestIdRef.current) return;

        if (silent) {
          setRefreshError(
            t("dashboard.refreshStale", {
              defaultValue: "Live update failed. Showing last successful data.",
            }),
          );
        } else {
          setBins([]);
          setError(
            err instanceof Error ? err.message : t("dashboard.loadError"),
          );
        }
      } finally {
        window.clearTimeout(timeoutId);
        if (myId === requestIdRef.current) {
          inFlightRef.current = false;
          setLoading(false);
          if (pendingRefreshRef.current) {
            pendingRefreshRef.current = false;
            void load(true);
          }
        }
      }
    },
    [t],
  );

  useEffect(() => {
    void load(false);
  }, [load]);

  useEffect(() => {
    let timer: number | undefined;

    const schedule = () => {
      if (timer != null) window.clearInterval(timer);
      timer = undefined;
      if (!getAutoRefresh(user?.id)) return;
      const ms = getRefreshIntervalMinutes(user?.id) * 60 * 1000;
      timer = window.setInterval(() => void load(true), ms);
    };

    schedule();

    const onPrefs = () => schedule();
    window.addEventListener("owner-prefs-updated", onPrefs);

    const onStorage = (e: StorageEvent) => {
      if (!e.key) return;
      if (
        e.key.startsWith("autoRefresh") ||
        e.key.startsWith("refreshInterval") ||
        e.key.startsWith("notificationPrefs")
      ) {
        schedule();
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      if (timer != null) window.clearInterval(timer);
      window.removeEventListener("owner-prefs-updated", onPrefs);
      window.removeEventListener("storage", onStorage);
    };
  }, [load, user?.id]);

  useEffect(() => {
    const onBinUpdated = () => {
      void load(true);
    };
    window.addEventListener("bin-updated", onBinUpdated);
    return () => window.removeEventListener("bin-updated", onBinUpdated);
  }, [load]);

  const stats = {
    total: bins.length,
    available: bins.filter((b) => b.status === "available").length,
    warning: bins.filter((b) => b.status === "warning").length,
    full: bins.filter((b) => b.status === "full").length,
    offline: bins.filter((b) => b.status === "offline").length,
  };

  const needsAttentionAll = bins.filter((b) =>
    ["full", "warning", "offline"].includes(b.status),
  );
  const needsAttention = needsAttentionAll.slice(0, MAX_ATTENTION);
  const attentionExtra = Math.max(0, needsAttentionAll.length - MAX_ATTENTION);
  const individualBins = [...bins]
    .sort((a, b) => {
      const firstFill = a.fill ?? -1;
      const secondFill = b.fill ?? -1;
      return sortFillDescending
        ? secondFill - firstFill
        : firstFill - secondFill;
    })
    .slice(0, 4);
  const fullBins = bins.filter((bin) => bin.status === "full");
  const offlineBins = bins.filter((bin) => bin.status === "offline");
  const warningBins = bins.filter((bin) => bin.status === "warning");

  const formatLocations = (affectedBins: BinCard[]) => {
    const locations = affectedBins.slice(0, 2).map((bin) => bin.location);
    return affectedBins.length > 2
      ? `${locations.join(", ")} +${affectedBins.length - 2} more`
      : locations.join(", ");
  };
  const telemetryMessage = loading
    ? "Checking the latest bin status..."
    : fullBins.length > 0
      ? `Collection needed: ${formatLocations(fullBins)} ${fullBins.length === 1 ? "is" : "are"} full.`
      : offlineBins.length > 0
        ? `Connection issue: ${formatLocations(offlineBins)} ${offlineBins.length === 1 ? "is" : "are"} not reporting.`
        : warningBins.length > 0
          ? `Heads up: ${formatLocations(warningBins)} ${warningBins.length === 1 ? "is" : "are"} nearing capacity.`
          : "All bins are online and operating normally.";

  return (
    <motion.div
      className="space-y-6 text-left"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="m-0 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
            {t("dashboard.title")}
          </h1>
          <p className="m-0 mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            {t("dashboard.subtitle")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/owner/bins")}
          className="flex cursor-pointer items-center gap-1.5 self-start rounded-xl border-none bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800 active:scale-[0.98] dark:bg-emerald-600"
        >
          {t("dashboard.viewMyBins")} <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-900/20 dark:text-rose-300">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void load(false)}
            className="cursor-pointer border-none bg-transparent text-xs font-semibold underline"
          >
            {t("common.retry")}
          </button>
        </div>
      )}

      {refreshError && !error && (
        <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-300">
          <span>{refreshError}</span>
          <button
            type="button"
            onClick={() => void load(false)}
            className="cursor-pointer border-none bg-transparent font-semibold underline"
          >
            {t("common.retry")}
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
        {[
          {
            label: t("common.totalBins"),
            value: stats.total,
            icon: Trash2,
            textColor: "text-slate-600 dark:text-slate-300",
            iconBg: "bg-slate-100 dark:bg-slate-800",
            accent: "bg-slate-400",
            surface: "from-slate-50/90 dark:from-slate-800/80",
            ring: "hover:border-slate-300 dark:hover:border-slate-600",
          },
          {
            label: t("common.available"),
            value: stats.available,
            icon: CheckCircle2,
            textColor: statusConfig.available.textColor,
            iconBg: statusConfig.available.iconBg,
            accent: "bg-emerald-500",
            surface: "from-emerald-50/80 dark:from-emerald-950/35",
            ring: "hover:border-emerald-300 dark:hover:border-emerald-700",
          },
          {
            label: t("common.warning"),
            value: stats.warning,
            icon: AlertTriangle,
            textColor: statusConfig.warning.textColor,
            iconBg: statusConfig.warning.iconBg,
            accent: "bg-amber-500",
            surface: "from-amber-50/80 dark:from-amber-950/35",
            ring: "hover:border-amber-300 dark:hover:border-amber-700",
          },
          {
            label: t("common.full"),
            value: stats.full,
            icon: AlertCircle,
            textColor: statusConfig.full.textColor,
            iconBg: statusConfig.full.iconBg,
            accent: "bg-rose-500",
            surface: "from-rose-50/80 dark:from-rose-950/35",
            ring: "hover:border-rose-300 dark:hover:border-rose-700",
          },
          {
            label: t("common.offline"),
            value: stats.offline,
            icon: WifiOff,
            textColor: statusConfig.offline.textColor,
            iconBg: statusConfig.offline.iconBg,
            accent: "bg-slate-400",
            surface: "from-slate-50/90 dark:from-slate-800/80",
            ring: "hover:border-slate-300 dark:hover:border-slate-600",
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
                    className={`m-0 truncate text-sm font-bold uppercase tracking-[0.14em] ${s.textColor}`}
                  >
                    {s.label}
                  </p>
                  <p className="m-0 mt-1.5 text-4xl font-extrabold leading-none tabular-nums tracking-tight text-slate-900 dark:text-slate-50">
                    {loading ? "—" : s.value}
                  </p>
                </div>
                <div
                  className={`shrink-0 rounded-lg p-2 shadow-sm ${s.iconBg}`}
                >
                  <Icon className={`h-3.5 w-3.5 ${s.textColor}`} />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-6 lg:items-stretch">
        <div className="flex h-[380px] flex-col overflow-hidden rounded-2xl border border-slate-200 shadow-sm dark:border-slate-700 sm:h-[460px] lg:col-span-4 lg:h-auto lg:min-h-[560px]">
          <div
            className={`flex shrink-0 flex-col gap-2 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 ${
              theme === "dark"
                ? "border-slate-800 bg-slate-900"
                : "border-slate-200 bg-white"
            }`}
          >
            <div>
              <h3
                className={`m-0 flex items-center gap-2 text-sm font-bold sm:text-base ${
                  theme === "dark" ? "text-white" : "text-slate-800"
                }`}
              >
                <MapPin className="h-4 w-4 text-emerald-500" />
                Cambodia Smartbin Map
              </h3>
              <p
                className={`m-0 mt-0.5 text-[11px] ${
                  theme === "dark" ? "text-slate-400" : "text-slate-500"
                }`}
              >
                Live status of your bins across the network
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              {[
                { label: t("common.available"), color: "bg-emerald-500" },
                { label: t("common.warning"), color: "bg-amber-500" },
                { label: t("common.full"), color: "bg-rose-500" },
                { label: t("common.offline"), color: "bg-slate-400" },
              ].map((item) => (
                <span
                  key={item.label}
                  className={`flex items-center gap-1.5 text-xs font-semibold ${
                    theme === "dark" ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${item.color}`} />
                  {item.label}
                </span>
              ))}
            </div>
          </div>

          <div className="relative min-h-0 flex-1">
            <OSMMap bins={bins} />
            <div className="absolute left-3 top-3 w-[min(250px,calc(100%-1.5rem))] rounded-xl border border-slate-200 bg-white p-3 text-slate-900 shadow-lg backdrop-blur-md dark:border-slate-700 dark:bg-black dark:text-white">
              <button
                type="button"
                onClick={() => setTelemetryOpen((v) => !v)}
                className="flex w-full cursor-pointer items-center justify-between gap-3 border-none bg-transparent p-0 text-left"
                aria-expanded={telemetryOpen}
              >
                <p className="m-0 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-red-600 dark:text-red-400">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-300 opacity-70" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
                  </span>
                  Live telemetry
                </p>
                <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
                  <Radio className="h-3.5 w-3.5" />
                  {telemetryOpen ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </span>
              </button>
              <AnimatePresence initial={false}>
                {telemetryOpen && (
                  <motion.div
                    key="telemetry-body"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="overflow-hidden"
                  >
                    <div className="mt-2.5 border-t border-slate-200 pt-2.5 dark:border-slate-800">
                      <p className="m-0 text-xs font-semibold leading-relaxed text-slate-700 dark:text-slate-200">
                        {telemetryMessage}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              {!telemetryOpen && (
                <p className="m-0 mt-1.5 truncate text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  {telemetryMessage}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex h-[380px] flex-col rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-[#1E293B] sm:h-[460px] lg:col-span-2 lg:h-auto lg:min-h-[560px]">
          <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-700">
            <h3 className="m-0 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-60 motion-safe:animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500" />
              </span>
              {t("dashboard.needsAttention")}
            </h3>
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-2.5 py-2.5">
            {loading && (
              <div className="flex flex-1 items-center justify-center gap-2 text-xs text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                {t("common.loading")}
              </div>
            )}

            {!loading && needsAttention.length === 0 && (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 px-4 text-center">
                <div className="rounded-full bg-emerald-50 p-3 dark:bg-emerald-900/20">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <p className="m-0 text-xs font-medium text-slate-600 dark:text-slate-300">
                  {t("dashboard.noAttention")}
                </p>
              </div>
            )}

            {!loading && needsAttention.length > 0 && (
              <div className="flex flex-col gap-2">
                {needsAttention.map((bin, i) => {
                  const cfg = statusConfig[bin.status];
                  const StatusIcon = cfg.icon;
                  return (
                    <motion.button
                      key={bin.id}
                      type="button"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        ...cardHover.transition,
                        delay: i * 0.04,
                      }}
                      whileHover={cardHover.whileHover}
                      whileTap={cardHover.whileTap}
                      onClick={() => navigate(`/owner/bins/${bin.id}`)}
                      className="w-full shrink-0 cursor-pointer rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:bg-slate-800"
                    >
                      <div className="flex items-start gap-2">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${cfg.iconBg}`}
                        >
                          <StatusIcon
                            className={`h-3.5 w-3.5 ${cfg.textColor}`}
                          />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="m-0 flex min-w-0 flex-1 items-center gap-1.5 truncate text-sm font-bold text-slate-800 dark:text-slate-100">
                              <span className="truncate">{bin.name}</span>
                            </p>
                            <span
                              className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-bold uppercase ${cfg.badge}`}
                            >
                              {t(cfg.labelKey)}
                            </span>
                          </div>
                          <LocationRow bin={bin} />
                          <div
                            className={`mt-1.5 flex items-center gap-1 text-[10px] ${cfg.textColor}`}
                          >
                            <Clock className="h-3 w-3" />
                            <span>
                              {t("common.updated")}: {bin.lastUpdated}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}

                {attentionExtra > 0 && (
                  <p className="m-0 px-1 text-center text-[11px] text-slate-400">
                    {t("dashboard.moreAttention", { count: attentionExtra })}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="shrink-0 border-t border-slate-100 p-2.5 dark:border-slate-700">
            <button
              type="button"
              onClick={() => navigate("/owner/alerts")}
              className="w-full cursor-pointer rounded-xl border border-emerald-700 bg-emerald-700 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800 active:scale-[0.98] dark:border-emerald-500 dark:bg-emerald-600 dark:text-white dark:hover:bg-emerald-500"
            >
              {t("dashboard.viewAllAlerts")}
            </button>
          </div>
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="m-0 text-sm font-bold text-slate-800 dark:text-slate-100">
            {t("dashboard.individualStatus")}
          </h3>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSortFillDescending((current) => !current)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#1E293B] dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label={`Sort by fill level, ${sortFillDescending ? "highest first" : "lowest first"}`}
            >
              Sort by: Fill level
              <ArrowDownUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => navigate("/owner/bins")}
              className="cursor-pointer border-none bg-transparent text-xs font-semibold text-emerald-600 transition hover:underline"
            >
              {t("common.viewAll")}{" "}
              <ArrowRight className="inline h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin" />
            {t("dashboard.loadingBins")}
          </div>
        ) : individualBins.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 py-12 text-center text-sm text-slate-500 dark:border-slate-700">
            {error ? t("dashboard.loadError") : t("dashboard.noBins")}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {individualBins.map((bin, i) => {
              const cfg = statusConfig[bin.status];
              return (
                <motion.button
                  key={bin.id}
                  type="button"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    ...cardHover.transition,
                    delay: 0.05 + i * 0.04,
                  }}
                  whileHover={cardHover.whileHover}
                  whileTap={cardHover.whileTap}
                  onClick={() => navigate(`/owner/bins/${bin.id}`)}
                  className={`cursor-pointer rounded-2xl border ${cfg.border} bg-white p-4 text-left shadow-sm transition hover:shadow-md dark:bg-[#1E293B]`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="m-0 min-w-0 flex-1 truncate text-sm font-bold text-slate-800 dark:text-slate-100">
                      {bin.name}
                    </p>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-bold uppercase ${cfg.badge}`}
                    >
                      {t(cfg.labelKey)}
                    </span>
                  </div>

                  <LocationRow bin={bin} />

                  <div className="mt-4">
                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-wide text-slate-400">
                      <span>{t("dashboard.fillLevel")}</span>
                      <span className="tabular-nums">
                        {bin.fill !== null ? `${bin.fill}%` : t("common.na")}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                      {bin.fill !== null && (
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${cfg.bar}`}
                          style={{ width: `${Math.min(100, bin.fill)}%` }}
                        />
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <BatteryLevelIcon level={bin.battery} />
                      {bin.battery !== null
                        ? `${bin.battery}%`
                        : t("common.na")}
                    </span>
                    <span className="flex items-center gap-1">
                      {bin.lastUpdated}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
};
