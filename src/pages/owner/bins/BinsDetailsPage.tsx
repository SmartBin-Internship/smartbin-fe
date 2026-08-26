import React, { useEffect, useState } from "react";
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
} from "lucide-react";
import { binService, toBinCard } from "../../../services/bin.service";
import type { SmartBin, BinCard } from "../../../types/bin";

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
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const [raw, setRaw] = useState<SmartBin | null>(null);
  const [bin, setBin] = useState<BinCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await binService.getById(id, controller.signal);
        if (!active) return;
        setRaw(data);
        setBin(toBinCard(data));
      } catch (err: any) {
        if (
          !active ||
          err?.name === "CanceledError" ||
          err?.code === "ERR_CANCELED"
        ) {
          return;
        }
        setError(err.message || t("binDetails.binNotFound"));
        setRaw(null);
        setBin(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [id, t]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center gap-2 text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin" />
        {t("binDetails.loadingBin")}
      </div>
    );
  }

  if (error || !bin || !raw) {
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

  return (
    <motion.div
      className="space-y-6 text-left"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
    >
      <div>
        <Link
          to="/owner/bins"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 hover:text-emerald-600 dark:border-slate-700 dark:bg-[#1E293B] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-emerald-400"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t("binDetails.myBins")}</span>
        </Link>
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

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          whileHover={{ y: -2 }}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-[#1E293B]"
        >
          <h3 className="m-0 mb-4 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
            <MapPin className="h-4 w-4 text-emerald-600" />
            {t("binDetails.location")}
          </h3>
          <div className="rounded-xl bg-slate-50 p-3.5 text-xs dark:bg-slate-800/40">
            <p className="m-0 font-bold text-slate-800 dark:text-slate-100">
              {bin.location}
            </p>
            {bin.latitude != null && bin.longitude != null ? (
              <p className="m-0 mt-1 font-mono text-slate-500 dark:text-slate-400">
                Lat: {bin.latitude.toFixed(5)} • Long:{" "}
                {bin.longitude.toFixed(5)}
              </p>
            ) : (
              <p className="m-0 mt-1 text-slate-400">
                {t("binDetails.gpsUnavailable", {
                  defaultValue: "GPS coordinates unavailable",
                })}
              </p>
            )}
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
            <Cpu className="h-4 w-4 text-emerald-600" />
            {t("binDetails.hardware")}
          </h3>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/40">
              <p className="m-0 text-[10px] font-bold uppercase text-slate-400">
                {t("binDetails.deviceEui")}
              </p>
              <p className="m-0 mt-0.5 break-all font-mono font-bold text-slate-800 dark:text-slate-100">
                {raw.deviceEui}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/40">
              <p className="m-0 text-[10px] font-bold uppercase text-slate-400">
                {t("binDetails.binId")}
              </p>
              <p className="m-0 mt-0.5 break-all font-mono font-bold text-slate-800 dark:text-slate-100">
                {raw.id}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/40">
              <p className="m-0 text-[10px] font-bold uppercase text-slate-400">
                {t("binDetails.created")}
              </p>
              <p className="m-0 mt-0.5 font-bold text-slate-800 dark:text-slate-100">
                {new Date(raw.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/40">
              <p className="m-0 text-[10px] font-bold uppercase text-slate-400">
                {t("binDetails.lastUpdated")}
              </p>
              <p className="m-0 mt-0.5 font-bold text-slate-800 dark:text-slate-100">
                {bin.lastUpdated}
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {raw.status === null && (
        <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-800/40">
          <WifiOff className="h-4 w-4 shrink-0 text-slate-400" />
          {t("binDetails.sensorNotAvailable")}
        </div>
      )}
    </motion.div>
  );
};
