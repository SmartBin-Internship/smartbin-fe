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
} from "lucide-react";
import { binService, toBinCard } from "../../../services/bin.service";
import { alertService } from "../../../services/alert.service";
import type { SmartBin, BinCard } from "../../../types/bin";
import { OSMMap } from "../../../components/map/OSMMap";

interface BinAlertRow {
  id: string;
  binId: string;
  type: string;
  message: string;
  triggeredAt: string;
  isResolved?: boolean;
}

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

export const BinDetailsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const [raw, setRaw] = useState<SmartBin | null>(null);
  const [bin, setBin] = useState<BinCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [recentAlerts, setRecentAlerts] = useState<BinAlertRow[]>([]);
  const [alertsLoading, setAlertsLoading] = useState(false);
  const [alertsError, setAlertsError] = useState("");
  const binRequestIdRef = useRef(0);
  const alertsRequestIdRef = useRef(0);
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

  const loadAlerts = useCallback(async () => {
    if (!id) return;
    const requestId = ++alertsRequestIdRef.current;
    setAlertsLoading(true);
    setAlertsError("");
    try {
      const all = await alertService.getUnresolved();
      if (requestId !== alertsRequestIdRef.current) return;
      const forBin = (all as BinAlertRow[])
        .filter((a) => a.binId === id)
        .sort(
          (a, b) =>
            new Date(b.triggeredAt).getTime() -
            new Date(a.triggeredAt).getTime(),
        )
        .slice(0, 3);
      setRecentAlerts(forBin);
      setAlertsError("");
    } catch {
      if (requestId !== alertsRequestIdRef.current) return;
      setAlertsError(
        t("binDetails.alertsLoadFailed", {
          defaultValue: "Could not load alerts.",
        }),
      );
    } finally {
      if (requestId === alertsRequestIdRef.current) {
        setAlertsLoading(false);
      }
    }
  }, [id, t]);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    void loadBin(controller.signal, false);
    void loadAlerts();
    return () => controller.abort();
  }, [id, loadBin, loadAlerts]);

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
        void loadAlerts();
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
  }, [id, loadBin, loadAlerts]);

  useEffect(() => {
    let timer: number | null = null;
    const onAlertsUpdated = () => {
      if (timer != null) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        timer = null;
        void loadAlerts();
      }, 400);
    };
    window.addEventListener("alerts-updated", onAlertsUpdated);
    return () => {
      window.removeEventListener("alerts-updated", onAlertsUpdated);
      if (timer != null) window.clearTimeout(timer);
    };
  }, [loadAlerts]);

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // ignore
    }
  };

  const formatAlertTime = (iso: string) => {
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
          : "binDetails.batteryLabel.good";

  const hasCoords = bin.latitude != null && bin.longitude != null;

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
                    {t(batteryLabelKey)}
                  </p>
                </div>
                <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
                  <Activity className="h-3.5 w-3.5" />
                  {bin.battery !== null
                    ? t("binDetails.fromLastReading")
                    : t("binDetails.noBatteryTelemetry")}
                </div>
              </>
            )}

            {slot === 2 && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {t("binDetails.thresholds")}
                  </span>
                  <Layers className="h-4 w-4 text-slate-400" />
                </div>
                <div className="my-auto space-y-3.5 text-xs">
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
              </>
            )}
          </motion.div>
        ))}
      </div>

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
        <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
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
              copy: false,
            },
            {
              key: "updated",
              label: t("binDetails.lastUpdated"),
              value: bin.lastUpdated,
              copy: false,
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
        transition={{ delay: 0.25 }}
        whileHover={{ y: -2 }}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-[#1E293B]"
      >
        <h3 className="m-0 mb-4 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
          <MapPin className="h-4 w-4 text-emerald-600" />
          {t("binDetails.location")}
        </h3>

        <div className="mb-4 rounded-xl bg-slate-50 p-3.5 text-xs dark:bg-slate-800/40">
          <p className="m-0 font-bold text-slate-800 dark:text-slate-100">
            {bin.location}
          </p>
          {bin.district && (
            <p className="m-0 mt-1 font-semibold text-emerald-700 dark:text-emerald-400">
              {t("common.district", { defaultValue: "District" })}:{" "}
              {bin.district}
            </p>
          )}
          {hasCoords ? (
            <p className="m-0 mt-1 font-mono text-slate-500 dark:text-slate-400">
              Lat: {bin.latitude!.toFixed(5)} • Long:{" "}
              {bin.longitude!.toFixed(5)}
            </p>
          ) : (
            <p className="m-0 mt-1 text-slate-400">
              {t("binDetails.gpsUnavailable", {
                defaultValue: "GPS coordinates unavailable",
              })}
            </p>
          )}
        </div>

        {hasCoords ? (
          <div className="h-[280px] w-full overflow-hidden rounded-xl sm:h-[320px]">
            <OSMMap bins={[bin]} />
          </div>
        ) : (
          <div className="flex h-[160px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-xs text-slate-400 dark:border-slate-600 dark:bg-slate-800/40">
            {t("binDetails.mapUnavailable", {
              defaultValue: "Map unavailable — no GPS coordinates",
            })}
          </div>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-[#1E293B]"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <h3 className="m-0 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
            <Bell className="h-4 w-4 text-emerald-600" />
            {t("binDetails.recentAlerts", {
              defaultValue: "Recent alerts",
            })}
          </h3>
          <Link
            to="/owner/alerts"
            className="text-[11px] font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
          >
            {t("common.viewAll", { defaultValue: "View all" })}
          </Link>
        </div>

        {alertsLoading && recentAlerts.length === 0 ? (
          <div className="flex items-center gap-2 py-6 text-xs text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            {t("common.loading")}
          </div>
        ) : alertsError ? (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-300">
            <span>{alertsError}</span>
            <button
              type="button"
              onClick={() => void loadAlerts()}
              className="cursor-pointer border-none bg-transparent font-semibold underline"
            >
              {t("common.retry")}
            </button>
          </div>
        ) : recentAlerts.length === 0 ? (
          <p className="m-0 py-4 text-center text-xs text-slate-400">
            {t("binDetails.noRecentAlerts", {
              defaultValue: "No active alerts for this bin.",
            })}
          </p>
        ) : (
          <ul className="m-0 list-none space-y-2 p-0">
            {recentAlerts.map((a) => (
              <li
                key={a.id}
                className="rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-3 dark:border-slate-700 dark:bg-slate-800/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="m-0 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                      {a.type.replace(/_/g, " ")}
                    </p>
                    <p className="m-0 mt-0.5 text-xs font-medium text-slate-800 dark:text-slate-100">
                      {a.message}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-slate-400">
                    {formatAlertTime(a.triggeredAt)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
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
