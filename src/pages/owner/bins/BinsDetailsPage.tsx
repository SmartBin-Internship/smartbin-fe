import React, { useCallback, useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import {
  MapPin,
  Battery,
  AlertTriangle,
  Loader2,
  ArrowLeft,
  Gauge,
  Cpu,
  Clock,
  Layers,
  Activity,
  WifiOff,
  Copy,
  Check,
  Wrench,
  Bell,
  Navigation,
  TrendingUp,
  List,
  History,
} from "lucide-react";
import { sensorReadingService } from "../../../services/sensor-reading.service";
import type { SensorReading } from "../../../services/sensor-reading.service";
import { binService, toBinCard } from "../../../services/bin.service";
import { alertService } from "../../../services/alert.service";
import { maintenanceService } from "../../../services/maintenance.service";
import type { SmartBin, BinCard } from "../../../types/bin";
import { OSMMap } from "../../../components/map/OSMMap";

/** Local calendar YYYY-MM-DD (not UTC) so Cambodia days match the chart. */
function localDateKey(input: Date | string): string {
  const d = typeof input === "string" ? new Date(input) : input;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

type HistoryItem = {
  id: string;
  kind: "alert" | "maintenance";
  title: string;
  detail: string;
  statusLabel: string;
  statusTone: "rose" | "amber" | "emerald" | "slate" | "blue";
  at: string;
};

const statusConfig = {
  available: {
    labelKey: "common.available",
    messageKey: "binDetails.normalMessage",
    badge:
      "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
    border: "border-emerald-500",
    banner:
      "border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/60 dark:bg-emerald-900/20",
    bannerText: "text-emerald-800 dark:text-emerald-300",
  },
  warning: {
    labelKey: "common.warning",
    messageKey: "binDetails.warningMessage",
    badge:
      "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800",
    border: "border-amber-500",
    banner:
      "border-amber-200 dark:border-amber-800/60 bg-amber-50/60 dark:bg-amber-900/20",
    bannerText: "text-amber-800 dark:text-amber-300",
  },
  full: {
    labelKey: "common.full",
    messageKey: "binDetails.fullMessage",
    badge:
      "bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800",
    border: "border-rose-500",
    banner:
      "border-rose-200 dark:border-rose-800/60 bg-rose-50/60 dark:bg-rose-900/20",
    bannerText: "text-rose-800 dark:text-rose-300",
  },
  offline: {
    labelKey: "common.offline",
    messageKey: "binDetails.offlineMessage",
    badge:
      "bg-slate-100 dark:bg-slate-700/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700",
    border: "border-slate-300 dark:border-slate-600",
    banner:
      "border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/50",
    bannerText: "text-slate-700 dark:text-slate-300",
  },
} as const;

const toneClass = {
  rose: "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300",
  amber: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  emerald:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
  slate: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  blue: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
} as const;

export const BinDetailsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const [raw, setRaw] = useState<SmartBin | null>(null);
  const [bin, setBin] = useState<BinCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [readings, setReadings] = useState<SensorReading[]>([]);
  const [readingsLoading, setReadingsLoading] = useState(false);
  const [readingsError, setReadingsError] = useState("");
  const readingsRequestIdRef = useRef(0);
  const binRequestIdRef = useRef(0);
  const historyRequestIdRef = useRef(0);
  const debounceTimerRef = useRef<number | null>(null);

  const loadBin = useCallback(
    async (signal?: AbortSignal, silent = false) => {
      if (!id) return;
      const requestId = ++binRequestIdRef.current;
      try {
        if (!silent) {
          setLoading(true);
          setError("");
        }
        const data = await binService.getById(id, signal);
        if (requestId !== binRequestIdRef.current) return;
        setRaw(data);
        setBin(toBinCard(data));
        setError("");
        setLoading(false);
      } catch (err: any) {
        if (err?.name === "CanceledError" || err?.code === "ERR_CANCELED") {
          return;
        }
        if (requestId !== binRequestIdRef.current) return;
        if (!silent) {
          setError(err.message || t("binDetails.binNotFound"));
          setRaw(null);
          setBin(null);
        }
        setLoading(false);
      }
    },
    [id, t],
  );

  const loadHistory = useCallback(async () => {
    if (!id) return;
    const requestId = ++historyRequestIdRef.current;
    setHistoryLoading(true);
    setHistoryError("");
    try {
      const [alertsResult, requestsResult] = await Promise.allSettled([
        alertService.findByBin(id, 20),
        maintenanceService.getByBin(id, 20),
      ]);
      if (requestId !== historyRequestIdRef.current) return;

      const alertsFailed = alertsResult.status === "rejected";
      const maintFailed = requestsResult.status === "rejected";
      const alerts =
        alertsResult.status === "fulfilled" ? alertsResult.value : [];
      const requests =
        requestsResult.status === "fulfilled" ? requestsResult.value : [];

      if (alertsFailed && maintFailed) {
        setHistory([]);
        setHistoryError(
          t("binDetails.historyLoadFailed", {
            defaultValue: "Could not load alert & maintenance history.",
          }),
        );
        return;
      }

      if (alertsFailed || maintFailed) {
        setHistoryError(
          t("binDetails.historyPartialFailed", {
            defaultValue: alertsFailed
              ? "Alerts could not be loaded. Maintenance history is shown."
              : "Maintenance could not be loaded. Alert history is shown.",
          }),
        );
      } else {
        setHistoryError("");
      }

      const alertItems: HistoryItem[] = alerts.map((a) => {
        const isOpen = !a.isResolved;
        return {
          id: `alert-${a.id}`,
          kind: "alert" as const,
          title: a.type.replace(/_/g, " "),
          detail: a.message,
          statusLabel: isOpen
            ? t("common.active", { defaultValue: "Active" })
            : t("common.resolved", { defaultValue: "Resolved" }),
          statusTone: isOpen ? "rose" : "slate",
          at: a.triggeredAt,
        };
      });

      const maintItems: HistoryItem[] = requests.map((r) => {
        const tone =
          r.status === "completed"
            ? "emerald"
            : r.status === "in_progress"
              ? "amber"
              : "blue";
        const statusLabel =
          r.status === "completed"
            ? t("maintenance.status.completed", { defaultValue: "Completed" })
            : r.status === "in_progress"
              ? t("maintenance.status.inProgress", {
                  defaultValue: "In progress",
                })
              : t("maintenance.status.pending", { defaultValue: "Pending" });
        return {
          id: `maint-${r.id}`,
          kind: "maintenance" as const,
          title: t("binDetails.maintenanceRequest", {
            defaultValue: "Maintenance request",
          }),
          detail: [
            r.issueType,
            r.description?.trim() || null,
            (
              r as { resolutionNotes?: string | null }
            ).resolutionNotes?.trim() || null,
          ]
            .filter(Boolean)
            .join(" · "),
          statusLabel,
          statusTone: tone,
          at: r.updatedAt || r.createdAt,
        };
      });

      const merged = [...alertItems, ...maintItems].sort(
        (a, b) => new Date(b.at).getTime() - new Date(a.at).getTime(),
      );
      setHistory(merged.slice(0, 20));
    } catch {
      if (requestId !== historyRequestIdRef.current) return;
      setHistory([]);
      setHistoryError(
        t("binDetails.historyLoadFailed", {
          defaultValue: "Could not load alert & maintenance history.",
        }),
      );
    } finally {
      if (requestId === historyRequestIdRef.current) {
        setHistoryLoading(false);
      }
    }
  }, [id, t]);

  const loadReadings = useCallback(async () => {
    if (!id) return;
    const requestId = ++readingsRequestIdRef.current;
    setReadingsLoading(true);
    setReadingsError("");
    try {
      const data = await sensorReadingService.findByBin(id, 50);
      if (requestId !== readingsRequestIdRef.current) return;
      const sorted = [...data].sort(
        (a, b) =>
          new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime(),
      );
      setReadings(sorted);
      setReadingsError("");
    } catch {
      if (requestId !== readingsRequestIdRef.current) return;
      setReadingsError(
        t("binDetails.readingsLoadFailed", {
          defaultValue: "Could not load sensor readings.",
        }),
      );
    } finally {
      if (requestId === readingsRequestIdRef.current) {
        setReadingsLoading(false);
      }
    }
  }, [id, t]);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    void loadBin(controller.signal, false);
    void loadHistory();
    void loadReadings();
    return () => controller.abort();
  }, [id, loadBin, loadHistory, loadReadings]);

  useEffect(() => {
    if (!id) return;

    const onBinUpdated = (e: Event) => {
      const detail = (e as CustomEvent<{ binId?: string }>).detail;
      if (detail?.binId && detail.binId !== id) return;

      if (debounceTimerRef.current != null) {
        window.clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = window.setTimeout(() => {
        debounceTimerRef.current = null;
        void loadBin(undefined, true);
        void loadHistory();
        void loadReadings();
      }, 400);
    };

    window.addEventListener("bin-updated", onBinUpdated);
    return () => {
      window.removeEventListener("bin-updated", onBinUpdated);
      if (debounceTimerRef.current != null) {
        window.clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };
  }, [id, loadBin, loadHistory, loadReadings]);

  useEffect(() => {
    let timer: number | null = null;
    const onAlertsUpdated = () => {
      if (timer != null) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        timer = null;
        void loadHistory();
      }, 400);
    };
    window.addEventListener("alerts-updated", onAlertsUpdated);
    return () => {
      window.removeEventListener("alerts-updated", onAlertsUpdated);
      if (timer != null) window.clearTimeout(timer);
    };
  }, [loadHistory]);

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // ignore
    }
  };

  const formatTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleString(i18n.language, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return iso;
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center gap-2 text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin" />
        {t("binDetails.loadingBin")}
      </div>
    );
  }

  if ((error && !bin) || !bin || !raw) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="m-0 text-slate-500 dark:text-slate-400">
          {error || t("binDetails.binNotFound")}
        </p>
        <Link
          to="/owner/bins"
          className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-[#1E293B] dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("binDetails.backToBins")}
        </Link>
      </div>
    );
  }

  const cfg = statusConfig[bin.status];

  const batteryLabelKey =
    bin.battery === null
      ? "binDetails.batteryLabel.na"
      : bin.battery < 30
        ? "binDetails.batteryLabel.low"
        : bin.battery < 60
          ? "binDetails.batteryLabel.fair"
          : bin.battery < 80
            ? "binDetails.batteryLabel.good"
            : "binDetails.batteryLabel.excellent";

  const batteryBarColor =
    bin.battery === null
      ? "bg-slate-300 dark:bg-slate-600"
      : bin.battery < 30
        ? "bg-rose-500"
        : bin.battery < 60
          ? "bg-amber-500"
          : "bg-emerald-500";

  const hasCoords = bin.latitude != null && bin.longitude != null;

  const readingStatus = (
    fillLevelPct: number,
  ): "critical" | "warning" | "normal" => {
    const critical = raw.criticalThreshold ?? 90;
    const warning = raw.warningThreshold ?? 80;
    if (fillLevelPct >= critical) return "critical";
    if (fillLevelPct >= warning) return "warning";
    return "normal";
  };

  // Last 7 local days; each day = max fill that day
  const fillHistory7d = (() => {
    const days: { key: string; label: string; value: number | null }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      days.push({
        key: localDateKey(d),
        label: d.toLocaleDateString(i18n.language, { weekday: "short" }),
        value: null,
      });
    }
    for (const r of readings) {
      const key = localDateKey(r.recordedAt);
      const day = days.find((x) => x.key === key);
      if (day) {
        day.value =
          day.value === null
            ? r.fillLevelPct
            : Math.max(day.value, r.fillLevelPct);
      }
    }
    return days;
  })();

  const hasFillHistory = fillHistory7d.some((d) => d.value !== null);

  const showReportIssue =
    bin.status === "full" ||
    bin.status === "offline" ||
    bin.status === "warning" ||
    (bin.battery !== null && bin.battery < 30);

  return (
    <motion.div
      className="space-y-6 text-left"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/owner/bins"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 hover:text-emerald-600 dark:border-slate-700 dark:bg-[#1E293B] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-emerald-400"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t("binDetails.myBins")}</span>
        </Link>

        {showReportIssue && (
          <Link
            to={`/owner/maintenance?binId=${encodeURIComponent(bin.id)}`}
            className="inline-flex items-center gap-1.5 rounded-xl border-none bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800"
          >
            <Wrench className="h-3.5 w-3.5" />
            {t("maintenance.reportIssue")}
          </Link>
        )}
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-slate-700 dark:bg-[#1E293B]">
        <div>
          <h1 className="m-0 text-xl font-bold text-slate-900 dark:text-slate-100 sm:text-2xl">
            {bin.name}
          </h1>
          <p className="m-0 mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <MapPin className="h-3.5 w-3.5 text-emerald-600" />
            {bin.location}
          </p>
          {bin.district && (
            <p className="m-0 mt-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              {t("common.district", { defaultValue: "District" })}:{" "}
              {bin.district}
            </p>
          )}
        </div>
        <span
          className={`rounded-xl border px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider ${cfg.badge}`}
        >
          {t("binDetails.status")}: {t(cfg.labelKey)}
        </span>
      </div>

      <div
        className={`flex items-center gap-3 rounded-2xl border p-4 shadow-xs ${cfg.banner}`}
      >
        <AlertTriangle className={`h-5 w-5 shrink-0 ${cfg.bannerText}`} />
        <div className="flex-1">
          <p className={`m-0 text-xs font-semibold ${cfg.bannerText}`}>
            {t(cfg.messageKey)}
          </p>
        </div>
        <span className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
          <Clock className="h-3.5 w-3.5" />
          {t("binDetails.updated", { time: bin.lastUpdated })}
        </span>
      </div>

      {/* Row 1: Fill · 7d history · Battery */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[0, 1, 2].map((slot) => (
          <motion.div
            key={slot}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 + slot * 0.05 }}
            whileHover={{ y: -3, scale: 1.01 }}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-[#1E293B]"
          >
            {slot === 0 && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {t("binDetails.currentFillLevel")}
                  </span>
                  <Gauge className="h-4 w-4 text-slate-400" />
                </div>
                <div className="my-6 flex items-center justify-center">
                  <div
                    className={`flex h-32 w-32 items-center justify-center rounded-full border-[7px] ${cfg.border} bg-slate-50 dark:bg-slate-800/40`}
                  >
                    <div className="text-center">
                      <p className="m-0 text-3xl font-extrabold text-slate-900 dark:text-slate-100">
                        {bin.fill !== null ? `${bin.fill}%` : t("common.na")}
                      </p>
                      <p className="m-0 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        {t("binDetails.capacity")}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="text-center text-xs text-slate-400">
                  {t("binDetails.realTimeTelemetry", {
                    defaultValue: "Real-time level telemetry",
                  })}
                </div>
              </>
            )}

            {slot === 1 && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {t("binDetails.fillHistory7d", {
                      defaultValue: "Fill level history (7 days)",
                    })}
                  </span>
                  <TrendingUp className="h-4 w-4 text-slate-400" />
                </div>

                {readingsLoading && readings.length === 0 ? (
                  <div className="flex flex-1 items-center justify-center gap-2 py-6 text-xs text-slate-500">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t("common.loading")}
                  </div>
                ) : readingsError ? (
                  <div className="my-6 flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-300">
                    <span>{readingsError}</span>
                    <button
                      type="button"
                      onClick={() => void loadReadings()}
                      className="cursor-pointer border-none bg-transparent font-semibold underline"
                    >
                      {t("common.retry")}
                    </button>
                  </div>
                ) : !hasFillHistory ? (
                  <p className="m-0 py-8 text-center text-xs text-slate-400">
                    {t("binDetails.noFillHistory", {
                      defaultValue: "No sensor readings in the last 7 days.",
                    })}
                  </p>
                ) : (
                  <div className="my-4 flex h-44 items-end justify-between gap-2 px-0.5">
                    {fillHistory7d.map((d) => {
                      const st =
                        d.value !== null ? readingStatus(d.value) : "normal";
                      const barColor =
                        d.value === null
                          ? "bg-transparent"
                          : st === "critical"
                            ? "bg-rose-500"
                            : st === "warning"
                              ? "bg-amber-500"
                              : "bg-emerald-500";
                      const pct =
                        d.value === null
                          ? 0
                          : Math.min(100, Math.max(0, d.value));
                      return (
                        <div
                          key={d.key}
                          className="flex flex-1 flex-col items-center justify-end gap-1"
                          title={
                            d.value !== null
                              ? `${d.label}: ${d.value}%`
                              : d.label
                          }
                        >
                          <span className="text-[10px] font-bold tabular-nums text-slate-500">
                            {d.value !== null ? `${d.value}%` : "—"}
                          </span>
                          <div className="relative flex h-32 w-full items-end overflow-hidden rounded-md bg-slate-100 dark:bg-slate-800/60">
                            <div className="pointer-events-none absolute inset-0">
                              <div className="absolute left-0 right-0 top-1/4 h-px bg-slate-200/70 dark:bg-slate-700/50" />
                              <div className="absolute left-0 right-0 top-1/2 h-px bg-slate-200/70 dark:bg-slate-700/50" />
                              <div className="absolute left-0 right-0 top-3/4 h-px bg-slate-200/70 dark:bg-slate-700/50" />
                            </div>
                            <div
                              className={`relative w-full rounded-md transition-all duration-500 ${barColor}`}
                              style={{
                                height: `${pct}%`,
                                minHeight:
                                  d.value !== null && d.value > 0 ? 6 : 0,
                              }}
                            />
                          </div>
                          <span className="text-[10px] font-semibold uppercase text-slate-400">
                            {d.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {slot === 2 && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {t("binDetails.battery")}
                  </span>
                  <Battery className="h-4 w-4 text-slate-400" />
                </div>
                <div className="my-6 text-center">
                  <p
                    className={`m-0 text-4xl font-extrabold ${
                      bin.battery === null
                        ? "text-slate-400"
                        : bin.battery < 30
                          ? "text-rose-600"
                          : "text-emerald-600"
                    }`}
                  >
                    {bin.battery !== null ? `${bin.battery}%` : t("common.na")}
                  </p>
                  <p className="m-0 mt-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t(batteryLabelKey, {
                      defaultValue:
                        bin.battery !== null && bin.battery >= 80
                          ? "Excellent"
                          : undefined,
                    })}
                  </p>
                  {bin.battery !== null && (
                    <div className="mx-auto mt-3 h-1.5 w-28 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${batteryBarColor}`}
                        style={{ width: `${Math.min(100, bin.battery)}%` }}
                      />
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
                  <Activity className="h-3.5 w-3.5" />
                  {bin.battery !== null
                    ? t("binDetails.fromLastReading")
                    : t("binDetails.noBatteryTelemetry")}
                </div>
              </>
            )}
          </motion.div>
        ))}
      </div>

      {/* Row 2: Map + Recent readings */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          whileHover={{ y: -2 }}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-[#1E293B]"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <h3 className="m-0 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
              <MapPin className="h-4 w-4 text-emerald-600" />
              {t("binDetails.location")}
            </h3>
            {hasCoords && (
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${bin.latitude},${bin.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-700 shadow-xs transition hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-emerald-400 dark:hover:bg-slate-800"
              >
                <Navigation className="h-3 w-3" />
                {t("binDetails.directions", { defaultValue: "Directions" })}
              </a>
            )}
          </div>

          <div className="mb-4 rounded-xl bg-slate-50 p-3.5 text-sm dark:bg-slate-800/40">
            <p className="m-0 font-bold text-slate-800 dark:text-slate-100">
              {bin.location}
            </p>
            {bin.district && (
              <p className="m-0 mt-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                {t("common.district", { defaultValue: "District" })}:{" "}
                {bin.district}
              </p>
            )}
            {hasCoords ? (
              <p className="m-0 mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                Lat: {bin.latitude!.toFixed(5)} • Long:{" "}
                {bin.longitude!.toFixed(5)}
              </p>
            ) : (
              <p className="m-0 mt-1 text-xs text-slate-400">
                {t("binDetails.gpsUnavailable", {
                  defaultValue: "GPS coordinates unavailable",
                })}
              </p>
            )}
          </div>

          {hasCoords ? (
            <div className="h-[380px] w-full overflow-hidden rounded-xl sm:h-[420px]">
              <OSMMap bins={[bin]} />
            </div>
          ) : (
            <div className="flex h-[200px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-400 dark:border-slate-600 dark:bg-slate-800/40">
              {t("binDetails.mapUnavailable", {
                defaultValue: "Map unavailable — no GPS coordinates",
              })}
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          whileHover={{ y: -2 }}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-[#1E293B]"
        >
          <h3 className="m-0 mb-4 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
            <List className="h-4 w-4 text-emerald-600" />
            {t("binDetails.recentReadings", {
              defaultValue: "Recent sensor readings",
            })}
          </h3>

          {readingsLoading && readings.length === 0 ? (
            <div className="flex items-center gap-2 py-6 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" />
              {t("common.loading")}
            </div>
          ) : readingsError ? (
            <p className="m-0 py-4 text-center text-sm text-amber-700 dark:text-amber-300">
              {readingsError}
            </p>
          ) : readings.length === 0 ? (
            <p className="m-0 py-8 text-center text-sm text-slate-400">
              {t("binDetails.noReadings", {
                defaultValue: "No sensor readings yet.",
              })}
            </p>
          ) : (
            <div className="max-h-[420px] overflow-y-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="sticky top-0 bg-white dark:bg-[#1E293B]">
                  <tr className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    <th className="pb-3 pr-2 font-bold">
                      {t("binDetails.timestamp", {
                        defaultValue: "Timestamp",
                      })}
                    </th>
                    <th className="pb-3 pr-2 font-bold">
                      {t("binDetails.fillLevel", {
                        defaultValue: "Fill level",
                      })}
                    </th>
                    <th className="pb-3 pr-2 font-bold">
                      {t("binDetails.battery")}
                    </th>
                    <th className="pb-3 font-bold">{t("binDetails.status")}</th>
                  </tr>
                </thead>
                <tbody>
                  {readings.slice(0, 12).map((r) => {
                    const st = readingStatus(r.fillLevelPct);
                    const statusStyle =
                      st === "critical"
                        ? "text-rose-600 dark:text-rose-400"
                        : st === "warning"
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-emerald-600 dark:text-emerald-400";
                    return (
                      <tr
                        key={r.id}
                        className="border-t border-slate-100 dark:border-slate-700/60"
                      >
                        <td className="py-3 pr-2 text-slate-500 dark:text-slate-400">
                          {formatTime(r.recordedAt)}
                        </td>
                        <td className="py-3 pr-2 font-bold text-slate-800 dark:text-slate-100">
                          {r.fillLevelPct}%
                        </td>
                        <td className="py-3 pr-2 text-slate-600 dark:text-slate-300">
                          {r.batteryPct !== null
                            ? `${r.batteryPct}%`
                            : t("common.na")}
                        </td>
                        <td
                          className={`py-3 text-xs font-bold uppercase ${statusStyle}`}
                        >
                          {t(`binDetails.readingStatus.${st}`, {
                            defaultValue: st,
                          })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>

      {/* Row 3: Hardware + Thresholds */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          whileHover={{ y: -2 }}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-[#1E293B]"
        >
          <h3 className="m-0 mb-4 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
            <Cpu className="h-4 w-4 text-emerald-600" />
            {t("binDetails.hardware")}
          </h3>
          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
            {[
              {
                key: "eui",
                label: t("binDetails.deviceEui"),
                value: raw.deviceEui,
              },
              { key: "id", label: t("binDetails.binId"), value: raw.id },
              {
                key: "created",
                label: t("binDetails.created"),
                value: new Date(raw.createdAt).toLocaleDateString(),
                copy: false as boolean | undefined,
              },
              {
                key: "updated",
                label: t("binDetails.lastUpdated"),
                value: bin.lastUpdated,
                copy: false as boolean | undefined,
              },
            ].map((item) => (
              <div
                key={item.key}
                className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="m-0 text-[10px] font-bold uppercase text-slate-400">
                    {item.label}
                  </p>
                  {item.copy !== false && (
                    <button
                      type="button"
                      onClick={() => void copyText(item.key, item.value)}
                      className="cursor-pointer rounded border-none bg-transparent p-0.5 text-slate-400 transition hover:text-emerald-600"
                      title={t("common.copy", { defaultValue: "Copy" })}
                    >
                      {copiedKey === item.key ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
                </div>
                <p className="m-0 mt-0.5 break-all font-mono font-bold text-slate-800 dark:text-slate-100">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22 }}
          whileHover={{ y: -2 }}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-[#1E293B]"
        >
          <h3 className="m-0 mb-4 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
            <Layers className="h-4 w-4 text-emerald-600" />
            {t("binDetails.thresholds")}
          </h3>
          <div className="space-y-3.5 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-amber-50/60 p-2.5 dark:bg-amber-900/10">
              <span className="font-semibold text-amber-800 dark:text-amber-400">
                {t("common.warning")}
              </span>
              <span className="font-bold text-amber-700 dark:text-amber-300">
                {raw.warningThreshold}%
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-rose-50/60 p-2.5 dark:bg-rose-900/10">
              <span className="font-semibold text-rose-800 dark:text-rose-400">
                {t("binDetails.criticalFull")}
              </span>
              <span className="font-bold text-rose-700 dark:text-rose-300">
                {raw.criticalThreshold}%
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/50">
              <span className="font-semibold text-slate-600 dark:text-slate-300">
                {t("binDetails.depth")}
              </span>
              <span className="font-bold text-slate-800 dark:text-slate-100">
                {raw.binDepthCm ?? "—"} cm
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Row 4: Combined Alert + Maintenance history */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.28 }}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-[#1E293B]"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <h3 className="m-0 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
            <History className="h-4 w-4 text-emerald-600" />
            {t("binDetails.alertMaintHistory", {
              defaultValue: "Alert & maintenance history",
            })}
          </h3>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Link
              to="/owner/alerts"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 hover:text-emerald-600 dark:border-slate-700 dark:bg-[#1E293B] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-emerald-400"
            >
              <List className="h-3.5 w-3.5" />
              {t("common.viewAll", { defaultValue: "View all" })}
            </Link>
            <Link
              to="/owner/maintenance"
              className="inline-flex items-center gap-1.5 rounded-xl border-none bg-emerald-700 px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm transition hover:bg-emerald-800"
            >
              <Wrench className="h-3.5 w-3.5" />
              {t("binDetails.maintenanceRequest", {
                defaultValue: "Maintenance request",
              })}
            </Link>
          </div>
        </div>

        {historyError && (
          <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-300">
            <span>{historyError}</span>
            <button
              type="button"
              onClick={() => void loadHistory()}
              className="cursor-pointer border-none bg-transparent font-semibold underline"
            >
              {t("common.retry")}
            </button>
          </div>
        )}

        {historyLoading && history.length === 0 ? (
          <div className="flex items-center gap-2 py-6 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            {t("common.loading")}
          </div>
        ) : history.length === 0 && !historyError ? (
          <p className="m-0 py-6 text-center text-sm text-slate-400">
            {t("binDetails.noHistory", {
              defaultValue:
                "No alerts or maintenance requests for this bin yet.",
            })}
          </p>
        ) : history.length === 0 ? null : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="text-xs font-bold uppercase tracking-wide text-slate-400">
                  <th className="pb-3 pr-3">
                    {t("binDetails.type", { defaultValue: "Type" })}
                  </th>
                  <th className="pb-3 pr-3">
                    {t("binDetails.detail", { defaultValue: "Detail" })}
                  </th>
                  <th className="pb-3 pr-3">{t("binDetails.status")}</th>
                  <th className="pb-3">
                    {t("binDetails.when", { defaultValue: "When" })}
                  </th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr
                    key={h.id}
                    className="border-t border-slate-100 dark:border-slate-700/60"
                  >
                    <td className="py-3 pr-3">
                      <span className="inline-flex items-center gap-1.5">
                        {h.kind === "alert" ? (
                          <Bell className="h-3.5 w-3.5 text-rose-500" />
                        ) : (
                          <Wrench className="h-3.5 w-3.5 text-blue-500" />
                        )}
                        <span className="font-semibold capitalize text-slate-800 dark:text-slate-100">
                          {h.title}
                        </span>
                      </span>
                    </td>
                    <td className="max-w-[280px] py-3 pr-3 text-slate-600 dark:text-slate-300">
                      <span className="line-clamp-2">{h.detail || "—"}</span>
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold ${toneClass[h.statusTone]}`}
                      >
                        {h.statusLabel}
                      </span>
                    </td>
                    <td className="whitespace-nowrap py-3 text-slate-500 dark:text-slate-400">
                      {formatTime(h.at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      {raw.status === null && (
        <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-800/40">
          <WifiOff className="h-4 w-4 shrink-0 text-slate-400" />
          {t("binDetails.sensorNotAvailable")}
        </div>
      )}
    </motion.div>
  );
};
