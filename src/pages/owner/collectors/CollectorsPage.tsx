import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import {
  MapPin,
  Phone,
  Calendar,
  Truck,
  Users,
  AlertCircle,
  Clock,
  DollarSign,
  Loader2,
} from "lucide-react";
import { collectorService } from "../../../services/collector.service";
import type { CollectionLog } from "../../../types/collection-log";

// Use dynamic language for dates
const formatDate = (dateString: string, language: string) => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat(language, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

// Accurate variable names reflecting historical data
const getStats = (logs: CollectionLog[]) => {
  const totalCollections = logs.length;
  const distinctCollectors = new Set(
    logs.filter((l) => l.collector).map((l) => l.collector!.id),
  ).size;
  const missingCollectorRecords = logs.filter((l) => !l.collector).length;
  const lastCollection = logs.length > 0 ? logs[0].collectedAt : null;
  return {
    totalCollections,
    distinctCollectors,
    missingCollectorRecords,
    lastCollection,
  };
};

const cardHover = {
  whileHover: { y: -4, scale: 1.02 },
  whileTap: { scale: 0.98 },
  transition: { type: "spring" as const, stiffness: 320, damping: 22 },
};

export const CollectorsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [logs, setLogs] = useState<CollectionLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCollections = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await collectorService.getMyCollections();
        setLogs(data);
      } catch (err: unknown) {
        if (
          typeof err === "object" &&
          err !== null &&
          "response" in err &&
          (err as { response?: { status?: number } }).response?.status === 403
        ) {
          // Translated permission error
          setError(t("collectors.permissionDenied"));
        } else {
          // Translated generic error
          setError(t("collectors.loadFailed"));
        }
      } finally {
        setLoading(false);
      }
    };
    void fetchCollections();
  }, [t]);

  const stats = getStats(logs);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center dark:border-rose-900/40 dark:bg-rose-900/10">
        <AlertCircle className="mx-auto mb-2 h-8 w-8 text-rose-500" />
        <p className="text-sm font-semibold text-rose-700 dark:text-rose-400">
          {error}
        </p>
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
      <div>
        <h1 className="m-0 text-lg font-bold text-slate-900 dark:text-slate-100 sm:text-xl">
          {t("collectors.title", "My Collectors")}
        </h1>
        <p className="m-0 mt-1 text-xs text-slate-500 dark:text-slate-400">
          {t(
            "collectors.subtitle",
            "Monitor collection activities and manage collector assignments",
          )}
        </p>
      </div>

      {/* Stats Cards - ACCURATE LABELS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: t("collectors.stats.total", "Total Collections"),
            value: stats.totalCollections,
            icon: Truck,
            text: "text-emerald-600 dark:text-emerald-400",
            bg: "bg-emerald-100 dark:bg-emerald-900/30",
            display: String(stats.totalCollections),
          },
          {
            label: t("collectors.stats.distinct", "Distinct Collectors"),
            value: stats.distinctCollectors,
            icon: Users,
            text: "text-blue-600 dark:text-blue-400",
            bg: "bg-blue-100 dark:bg-blue-900/30",
            display: String(stats.distinctCollectors),
          },
          {
            label: t("collectors.stats.missing", "Missing Collector Data"),
            value: stats.missingCollectorRecords,
            icon: AlertCircle,
            text: "text-amber-600 dark:text-amber-400",
            bg: "bg-amber-100 dark:bg-amber-900/30",
            display: String(stats.missingCollectorRecords),
          },
          {
            label: t("collectors.stats.last", "Last Collection"),
            value: stats.lastCollection,
            icon: Clock,
            text: "text-purple-600 dark:text-purple-400",
            bg: "bg-purple-100 dark:bg-purple-900/30",
            display: stats.lastCollection
              ? formatDate(stats.lastCollection, i18n.language)
              : "N/A",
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
                <p
                  className={`mt-1 font-bold text-slate-900 dark:text-slate-100 ${i === 3 ? "max-w-[140px] truncate text-sm" : "text-2xl"}`}
                >
                  {s.display}
                </p>
              </div>
              <div className={`rounded-lg p-2 ${s.bg}`}>
                <Icon className={`h-5 w-5 ${s.text}`} />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-[#1E293B]">
        <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-4 dark:border-slate-700">
          <Calendar className="h-4 w-4 text-slate-500" />
          <h3 className="m-0 text-sm font-bold text-slate-800 dark:text-slate-100">
            {t("collectors.historyTitle", "Collection History")}
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="w-2/12 px-4 py-3">
                  {t("collectors.table.binName", "Bin Name")}
                </th>
                <th className="w-2/12 px-4 py-3">
                  {t("collectors.table.collector", "Collector")}
                </th>
                <th className="w-2/12 px-4 py-3">
                  {t("collectors.table.phone", "Phone")}
                </th>
                <th className="w-2/12 px-4 py-3">
                  {t("collectors.table.binLocation", "Location")}
                </th>
                <th className="w-1/12 px-4 py-3">
                  {t("collectors.table.fillBefore", "Fill %")}
                </th>
                <th className="w-1/12 px-4 py-3">
                  {t("collectors.table.paid", "Paid")}
                </th>
                <th className="w-2/12 px-4 py-3">
                  {t("collectors.table.collectedAt", "Collected At")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {logs.map((log) => (
                <tr
                  key={log.id}
                  className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                >
                  <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-slate-100">
                    {log.bin.name}
                  </td>
                  <td className="px-4 py-3.5">
                    {log.collector ? (
                      <div className="flex items-center gap-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400">
                          {log.collector.name.charAt(0)}
                        </div>
                        <span className="text-slate-700 dark:text-slate-300">
                          {log.collector.name}
                        </span>
                      </div>
                    ) : (
                      // Translated "Unassigned" badge
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-600 dark:bg-amber-900/20 dark:text-amber-400">
                        <AlertCircle className="h-3 w-3" />{" "}
                        {t("collectors.unassigned")}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    {log.collector?.phone ? (
                      <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        {log.collector.phone}
                      </div>
                    ) : (
                      <span className="text-slate-300 dark:text-slate-600">
                        —
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    {log.bin.locationName ? (
                      <div className="flex max-w-[160px] items-center gap-1.5 truncate text-slate-600 dark:text-slate-400">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span className="truncate">{log.bin.locationName}</span>
                      </div>
                    ) : (
                      <span className="text-slate-300 dark:text-slate-600">
                        —
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                      {Number(log.fillLevelBefore)}%
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    {log.paidAmount != null ? (
                      <div className="flex items-center gap-0.5 font-semibold text-emerald-600 dark:text-emerald-400">
                        <DollarSign className="h-3.5 w-3.5" />
                        {Number(log.paidAmount).toFixed(2)}
                      </div>
                    ) : (
                      <span className="text-slate-300 dark:text-slate-600">
                        —
                      </span>
                    )}
                  </td>
                  {/* Pass language to formatter */}
                  <td className="whitespace-nowrap px-4 py-3.5 text-slate-500 dark:text-slate-400">
                    {formatDate(log.collectedAt, i18n.language)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {logs.length === 0 && (
          <div className="p-12 text-center">
            <Calendar className="mx-auto mb-3 h-10 w-10 text-slate-300 dark:text-slate-600" />
            {/* Translated empty state */}
            <p className="m-0 text-sm font-semibold text-slate-800 dark:text-slate-200">
              {t("collectors.emptyTitle")}
            </p>
            <p className="m-0 mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t("collectors.emptyDesc")}
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
};
