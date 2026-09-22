import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import {
  LayoutGrid,
  List,
  Eye,
  Clock,
  MapPin,
  AlertTriangle,
  Loader2,
  Wrench,
} from "lucide-react";
import { binService } from "../../../services/bin.service";
import type { BinCard, BinStatusType } from "../../../types/bin";

const statusConfig = {
  available: {
    labelKey: "common.available",
    bg: "bg-emerald-100 dark:bg-emerald-900/40",
    text: "text-emerald-700 dark:text-emerald-400",
    bar: "bg-emerald-500",
    border: "border-emerald-200 dark:border-emerald-800",
  },
  warning: {
    labelKey: "common.warning",
    bg: "bg-amber-100 dark:bg-amber-900/40",
    text: "text-amber-700 dark:text-amber-400",
    bar: "bg-amber-500",
    border: "border-amber-200 dark:border-amber-800",
  },
  full: {
    labelKey: "common.full",
    bg: "bg-rose-100 dark:bg-rose-900/40",
    text: "text-rose-700 dark:text-rose-400",
    bar: "bg-rose-600",
    border: "border-rose-200 dark:border-rose-800",
  },
  offline: {
    labelKey: "common.offline",
    bg: "bg-slate-200 dark:bg-slate-700",
    text: "text-slate-600 dark:text-slate-300",
    bar: "bg-slate-400",
    border: "border-slate-200 dark:border-slate-700",
  },
} as const;

const cardHover = {
  whileHover: { y: -3, scale: 1.01 },
  whileTap: { scale: 0.985 },
  transition: { type: "spring" as const, stiffness: 320, damping: 24 },
};

function BatteryLevelIcon({
  level,
  size = 18,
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
  const showBolt = level != null && pct >= 85;
  const bodyW = 17;
  const innerW = bodyW - 4;
  const fillW = (pct / 100) * innerW;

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
        width={bodyW}
        height="11"
        rx="2.2"
        fill="#fff"
        stroke="#64748b"
        strokeWidth="2"
      />
      {level != null && pct > 0 && (
        <rect
          x="4"
          y="4.5"
          width={Math.max(fillW, 0)}
          height="7"
          rx="1"
          fill={color}
        />
      )}
      {showBolt && (
        <path
          d="M13.5 4.2 L10.8 7.8 H12.7 L11.8 11.8 L15.2 7.2 H13.2 Z"
          fill="#fff"
        />
      )}
    </svg>
  );
}

function batteryTextColor(battery: number | null): string {
  if (battery === null) return "text-slate-500";
  if (battery >= 60) return "text-emerald-600 dark:text-emerald-400";
  if (battery >= 30) return "text-amber-600 dark:text-amber-400";
  return "text-rose-600 dark:text-rose-400";
}

export const BinsPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const textQuery = (searchParams.get("q") || "").trim().toLowerCase();

  const [view, setView] = useState<"grid" | "table">("grid");
  const [filter, setFilter] = useState<"all" | BinStatusType>("all");
  const [bins, setBins] = useState<BinCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [navigatingId, setNavigatingId] = useState<string | null>(null);
  const dataLoaded = useRef(false);
  const requestIdRef = useRef(0);
  const debounceTimerRef = useRef<number | null>(null);
  const reportTimerRef = useRef<number | null>(null);

  const clearReportTimer = useCallback(() => {
    if (reportTimerRef.current != null) {
      window.clearTimeout(reportTimerRef.current);
      reportTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearReportTimer();
  }, [clearReportTimer]);

  const loadBins = useCallback(
    async (silent = false) => {
      const requestId = ++requestIdRef.current;
      try {
        if (!silent) {
          setLoading(true);
          setError("");
        }
        const data = await binService.getCards();
        // Stale response — ignore completely
        if (requestId !== requestIdRef.current) return;

        setBins(data);
        setError("");
        // Latest success always ends the spinner (even if this call was silent)
        setLoading(false);
      } catch (err: unknown) {
        if (requestId !== requestIdRef.current) return;
        if (!silent) {
          setError(err instanceof Error ? err.message : t("bins.loadError"));
          setBins([]);
        }
        setLoading(false);
      }
    },
    [t],
  );

  useEffect(() => {
    if (!dataLoaded.current) {
      void loadBins(false);
      dataLoaded.current = true;
    }
  }, [loadBins]);

  useEffect(() => {
    const onBinUpdated = () => {
      if (debounceTimerRef.current != null) {
        window.clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = window.setTimeout(() => {
        debounceTimerRef.current = null;
        void loadBins(true);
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
  }, [loadBins]);

  const goReportIssue = (binId: string) => {
    clearReportTimer();
    setNavigatingId(binId);
    reportTimerRef.current = window.setTimeout(() => {
      reportTimerRef.current = null;
      setNavigatingId(null);
      navigate(`/owner/maintenance?binId=${encodeURIComponent(binId)}`, {
        state: { openReport: true, binId },
      });
    }, 140);
  };

  const goDetails = (binId: string) => {
    clearReportTimer();
    setNavigatingId(null);
    navigate(`/owner/bins/${binId}`);
  };

  const filtered = bins.filter((b) => {
    const statusOk = filter === "all" || b.status === filter;
    const textOk =
      !textQuery ||
      b.name.toLowerCase().includes(textQuery) ||
      b.location.toLowerCase().includes(textQuery) ||
      (b.district?.toLowerCase().includes(textQuery) ?? false);
    return statusOk && textOk;
  });

  const counts = {
    all: bins.length,
    available: bins.filter((b) => b.status === "available").length,
    warning: bins.filter((b) => b.status === "warning").length,
    full: bins.filter((b) => b.status === "full").length,
    offline: bins.filter((b) => b.status === "offline").length,
  };

  const filterLabel = (key: "all" | BinStatusType) =>
    key === "all" ? t("common.all") : t(`common.${key}`);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center gap-2 text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin" /> {t("bins.loadingBins")}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-900/20 dark:text-rose-300">
        {error}
      </div>
    );
  }

  return (
    <motion.div
      className="space-y-6 text-left"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="m-0 text-lg font-bold text-slate-900 dark:text-slate-100 sm:text-xl">
            {t("bins.title")}
          </h1>
          <p className="m-0 mt-1 text-xs text-slate-500 dark:text-slate-400">
            {t("bins.subtitle")}
            {textQuery ? (
              <span className="ml-1 text-emerald-600">
                {t("bins.filteredBy", { query: searchParams.get("q") })}
              </span>
            ) : null}
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-[#1E293B]">
          <button
            type="button"
            onClick={() => setView("grid")}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg border-none px-3 py-1.5 text-xs font-semibold transition ${
              view === "grid"
                ? "bg-emerald-700 text-white"
                : "bg-transparent text-slate-600 dark:text-slate-300"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" /> {t("bins.grid")}
          </button>
          <button
            type="button"
            onClick={() => setView("table")}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg border-none px-3 py-1.5 text-xs font-semibold transition ${
              view === "table"
                ? "bg-emerald-700 text-white"
                : "bg-transparent text-slate-600 dark:text-slate-300"
            }`}
          >
            <List className="h-3.5 w-3.5" /> {t("bins.table")}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", "available", "warning", "full", "offline"] as const).map(
          (key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`cursor-pointer rounded-full border-none px-3.5 py-1.5 text-xs font-semibold transition active:scale-[0.97] ${
                filter === key
                  ? "bg-emerald-700 text-white"
                  : "bg-white text-slate-600 hover:bg-slate-50 dark:bg-[#1E293B] dark:text-slate-300"
              }`}
            >
              {filterLabel(key)} ({counts[key]})
            </button>
          ),
        )}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 py-16 text-center text-sm text-slate-500 dark:border-slate-700">
          {t("bins.noBinsFound")}
          {filter !== "all"
            ? t("bins.withStatus", { status: filterLabel(filter) })
            : ""}
          {textQuery
            ? t("bins.matching", { query: searchParams.get("q") })
            : ""}
          .
        </div>
      )}

      {view === "grid" && filtered.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {filtered.map((bin, i) => {
            const cfg = statusConfig[bin.status];
            const reporting = navigatingId === bin.id;
            return (
              <motion.div
                key={bin.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  ...cardHover.transition,
                  delay: Math.min(i * 0.03, 0.24),
                }}
                whileHover={cardHover.whileHover}
                whileTap={cardHover.whileTap}
                className={`flex flex-col justify-between rounded-2xl border ${cfg.border} bg-white p-4 shadow-sm transition duration-300 ease-out hover:shadow-lg dark:bg-[#1E293B]`}
              >
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    {bin.actionRequired ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600 dark:bg-rose-900/30 dark:text-rose-400">
                        <AlertTriangle className="h-3 w-3" />{" "}
                        {t("bins.actionRequired")}
                      </span>
                    ) : (
                      <span />
                    )}
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 text-[9px] font-bold ${cfg.bg} ${cfg.text}`}
                    >
                      {t(cfg.labelKey)}
                    </span>
                  </div>

                  <p className="m-0 truncate text-sm font-bold text-slate-800 dark:text-slate-100">
                    {bin.name}
                  </p>

                  {/* Location left · District right */}
                  <div className="mt-1.5 flex items-start justify-between gap-2">
                    <p className="m-0 flex min-w-0 flex-1 items-center gap-1 text-xs text-slate-600 dark:text-slate-300">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">{bin.location}</span>
                    </p>
                    {bin.district ? (
                      <span className="shrink-0 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                        {bin.district}
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-4">
                    <div className="flex justify-between text-[10px] font-bold text-slate-500 dark:text-slate-300">
                      <span>{t("bins.fillLevel")}</span>
                      <span>
                        {bin.fill !== null ? `${bin.fill}%` : t("common.na")}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                      {bin.fill !== null && (
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${cfg.bar}`}
                          style={{ width: `${Math.min(100, bin.fill)}%` }}
                        />
                      )}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] dark:border-slate-700/60">
                    <span
                      className={`flex items-center gap-2 font-semibold ${batteryTextColor(bin.battery)}`}
                    >
                      <BatteryLevelIcon level={bin.battery} size={18} />
                      {bin.battery !== null
                        ? `${bin.battery}%`
                        : t("common.na")}
                    </span>
                    <span className="flex items-center gap-1 text-slate-500">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      {bin.lastUpdated}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    onClick={() => goDetails(bin.id)}
                    className="w-full cursor-pointer rounded-xl border-none bg-emerald-700 py-2 text-xs font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-emerald-800 dark:bg-emerald-600"
                  >
                    {t("bins.viewDetails")}
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    disabled={reporting}
                    onClick={() => goReportIssue(bin.id)}
                    className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-transparent py-2 text-xs font-medium text-slate-600 transition-all duration-200 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 disabled:cursor-wait disabled:opacity-70 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/30 dark:hover:text-emerald-300"
                  >
                    {reporting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Wrench className="h-3.5 w-3.5" />
                    )}
                    {t("bins.reportIssue", { defaultValue: "Report Issue" })}
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {view === "table" && filtered.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-[#1E293B]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3 font-semibold text-slate-500">
                    {t("common.name")}
                  </th>
                  <th className="px-4 py-3 font-semibold text-slate-500">
                    {t("common.location")}
                  </th>
                  <th className="px-4 py-3 font-semibold text-slate-500">
                    {t("common.district", { defaultValue: "District" })}
                  </th>
                  <th className="px-4 py-3 font-semibold text-slate-500">
                    {t("common.status")}
                  </th>
                  <th className="px-4 py-3 font-semibold text-slate-500">
                    {t("common.fill")}
                  </th>
                  <th className="px-4 py-3 font-semibold text-slate-500">
                    {t("common.battery")}
                  </th>
                  <th className="px-4 py-3 font-semibold text-slate-500">
                    {t("common.updated")}
                  </th>
                  <th className="px-4 py-3 font-semibold text-slate-500">
                    {t("common.actions")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {filtered.map((bin) => {
                  const cfg = statusConfig[bin.status];
                  const reporting = navigatingId === bin.id;
                  return (
                    <tr
                      key={bin.id}
                      className="transition-colors duration-150 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-100">
                        {bin.name}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {bin.location}
                      </td>
                      <td className="px-4 py-3 font-medium text-emerald-700 dark:text-emerald-400">
                        {bin.district || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${cfg.bg} ${cfg.text}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${cfg.bar}`}
                          />
                          {t(cfg.labelKey)}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-100">
                        {bin.fill !== null ? `${bin.fill}%` : t("common.na")}
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        <span
                          className={`inline-flex items-center gap-1.5 ${batteryTextColor(bin.battery)}`}
                        >
                          <BatteryLevelIcon level={bin.battery} size={16} />
                          {bin.battery !== null
                            ? `${bin.battery}%`
                            : t("common.na")}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {bin.lastUpdated}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => goDetails(bin.id)}
                            aria-label={t("bins.viewDetails")}
                            className="cursor-pointer rounded-lg border-none bg-transparent p-1.5 text-slate-500 transition duration-150 hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-slate-700"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={reporting}
                            onClick={() => goReportIssue(bin.id)}
                            aria-label={t("bins.reportIssue", {
                              defaultValue: "Report Issue",
                            })}
                            className="cursor-pointer rounded-lg border-none bg-transparent p-1.5 text-slate-500 transition duration-150 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-60 dark:hover:bg-emerald-950/30"
                          >
                            {reporting ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Wrench className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </motion.div>
  );
};
