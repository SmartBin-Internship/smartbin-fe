import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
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
  X,
  Receipt,
} from "lucide-react";
import { collectorService } from "../../../services/collector.service";
import type { CollectionLog } from "../../../types/collection-log";
// Adjust this path if CollectorsPage.tsx lives at a different depth —
// should match however Login.tsx / OwnerSidebar.tsx import the same asset.
import logoImg from "../../../assets/saat.jpg";

const formatDate = (dateString: string, language: string) => {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(language, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

// Short, human-readable reference derived from the log id — gives the
// receipt something to be identified/cited by, which it had none of before.
const receiptRef = (log: CollectionLog) =>
  `#COL-${log.id.replace(/-/g, "").slice(0, 8).toUpperCase()}`;

const getStats = (logs: CollectionLog[]) => {
  const totalCollections = logs.length;
  const distinctCollectors = new Set(
    logs.filter((l) => l.collector?.id).map((l) => l.collector!.id),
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

function ReceiptRow({
  label,
  value,
  strong,
}: {
  label: string;
  value: React.ReactNode;
  strong?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-dashed border-slate-200 py-2.5 last:border-b-0 dark:border-slate-600">
      <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </span>
      <span
        className={`text-right text-sm ${
          strong
            ? "font-bold text-slate-900 dark:text-slate-100"
            : "font-medium text-slate-700 dark:text-slate-200"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

export const CollectorsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [logs, setLogs] = useState<CollectionLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<CollectionLog | null>(null);

  useEffect(() => {
    const fetchCollections = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await collectorService.getMyCollections();
        setLogs(Array.isArray(data) ? data : []);
      } catch (err: unknown) {
        const status =
          typeof err === "object" && err !== null && "response" in err
            ? (err as { response?: { status?: number } }).response?.status
            : undefined;

        if (status === 403) {
          setError(
            t("collectors.permissionDenied", {
              defaultValue: "You do not have permission to view collections.",
            }),
          );
        } else {
          setError(
            t("collectors.loadFailed", {
              defaultValue: "Failed to load collection history.",
            }),
          );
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
          {t("collectors.title", { defaultValue: "Collection History" })}
        </h1>
        <p className="m-0 mt-1 text-xs text-slate-500 dark:text-slate-400">
          {t("collectors.subtitle", {
            defaultValue:
              "Collections recorded for your bins by city collectors and staff",
          })}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: t("collectors.stats.total", {
              defaultValue: "Total Collections",
            }),
            icon: Truck,
            text: "text-emerald-600 dark:text-emerald-400",
            bg: "bg-emerald-100 dark:bg-emerald-900/30",
            display: String(stats.totalCollections),
            large: true,
          },
          {
            label: t("collectors.stats.distinct", {
              defaultValue: "Distinct Collectors",
            }),
            icon: Users,
            text: "text-blue-600 dark:text-blue-400",
            bg: "bg-blue-100 dark:bg-blue-900/30",
            display: String(stats.distinctCollectors),
            large: true,
          },
          {
            label: t("collectors.stats.missing", {
              defaultValue: "Missing Collector Data",
            }),
            icon: AlertCircle,
            text: "text-amber-600 dark:text-amber-400",
            bg: "bg-amber-100 dark:bg-amber-900/30",
            display: String(stats.missingCollectorRecords),
            large: true,
          },
          {
            label: t("collectors.stats.last", {
              defaultValue: "Last Collection",
            }),
            icon: Clock,
            text: "text-purple-600 dark:text-purple-400",
            bg: "bg-purple-100 dark:bg-purple-900/30",
            display: stats.lastCollection
              ? formatDate(stats.lastCollection, i18n.language)
              : "N/A",
            large: false,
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
                  className={`mt-1 font-bold text-slate-900 dark:text-slate-100 ${
                    s.large ? "text-2xl" : "max-w-[140px] truncate text-sm"
                  }`}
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

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-[#1E293B]">
        <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-4 dark:border-slate-700">
          <Calendar className="h-4 w-4 text-slate-500" />
          <h3 className="m-0 text-sm font-bold text-slate-800 dark:text-slate-100">
            {t("collectors.historyTitle", {
              defaultValue: "Collection History",
            })}
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-800/50 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">
                  {t("collectors.table.binName", { defaultValue: "Bin Name" })}
                </th>
                <th className="px-4 py-3">
                  {t("collectors.table.collector", {
                    defaultValue: "Collector",
                  })}
                </th>
                <th className="px-4 py-3">
                  {t("collectors.table.phone", { defaultValue: "Phone" })}
                </th>
                <th className="px-4 py-3">
                  {t("collectors.table.binLocation", {
                    defaultValue: "Location",
                  })}
                </th>
                <th className="px-4 py-3">
                  {t("collectors.table.fillBefore", {
                    defaultValue: "Fill %",
                  })}
                </th>
                <th className="px-4 py-3">
                  {t("collectors.table.paid", { defaultValue: "Paid" })}
                </th>
                <th className="px-4 py-3">
                  {t("collectors.table.collectedAt", {
                    defaultValue: "Collected At",
                  })}
                </th>
                <th className="px-4 py-3 text-center">
                  {t("collectors.table.receipt", { defaultValue: "Receipt" })}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {logs.map((log) => {
                const binName = log.bin?.name || log.binId || "—";
                const location = log.bin?.locationName || null;
                const district = log.bin?.district || null;

                return (
                  <tr
                    key={log.id}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-slate-100">
                      {binName}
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
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-600 dark:bg-amber-900/20 dark:text-amber-400">
                          <AlertCircle className="h-3 w-3" />
                          {t("collectors.unassigned", {
                            defaultValue: "Unassigned",
                          })}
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
                      {location || district ? (
                        <div className="flex max-w-[180px] flex-col gap-0.5 text-slate-600 dark:text-slate-400">
                          {location && (
                            <div className="flex items-center gap-1.5 truncate">
                              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                              <span className="truncate">{location}</span>
                            </div>
                          )}
                          {district && (
                            <span className="pl-5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                              {district}
                            </span>
                          )}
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
                      {log.paidAmount != null && log.paidAmount !== "" ? (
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
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-500 dark:text-slate-400">
                      {formatDate(log.collectedAt, i18n.language)}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <button
                        type="button"
                        onClick={() => setReceipt(log)}
                        title={t("collectors.viewReceipt", {
                          defaultValue: "View receipt",
                        })}
                        className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-600 dark:bg-slate-800 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-400"
                      >
                        <Receipt className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {logs.length === 0 && (
          <div className="p-12 text-center">
            <Calendar className="mx-auto mb-3 h-10 w-10 text-slate-300 dark:text-slate-600" />
            <p className="m-0 text-sm font-semibold text-slate-800 dark:text-slate-200">
              {t("collectors.emptyTitle", {
                defaultValue: "No collections yet",
              })}
            </p>
            <p className="m-0 mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t("collectors.emptyDesc", {
                defaultValue:
                  "When a collector empties your bins, the history will appear here.",
              })}
            </p>
          </div>
        )}
      </div>

      {/* Collection receipt — now a compact centered modal instead of a
          full-height side drawer, since ~9 short fields don't need that
          much vertical real estate. */}
      <AnimatePresence>
        {receipt && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setReceipt(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="collection-receipt-title"
              className="flex w-full max-w-sm flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#0F172A]"
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: "spring", stiffness: 340, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Receipt header */}
              <div className="shrink-0 border-b border-emerald-600/30 bg-emerald-700 px-5 py-4 text-white dark:bg-emerald-800">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={logoImg}
                      alt="SAAT"
                      className="h-7 w-7 shrink-0 rounded-full object-cover ring-1 ring-white/40"
                    />
                    <p
                      id="collection-receipt-title"
                      className="m-0 text-sm font-bold tracking-wide"
                    >
                      {t("collectors.receiptTitle", {
                        defaultValue: "Collection Receipt",
                      })}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReceipt(null)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-none bg-white/15 text-white transition hover:bg-white/25"
                    aria-label={t("common.close", { defaultValue: "Close" })}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="m-0 mt-1 text-[11px] text-emerald-100">
                  {receiptRef(receipt)} ·{" "}
                  {formatDate(receipt.collectedAt, i18n.language)}
                </p>
              </div>

              <div className="max-h-[70vh] flex-1 overflow-y-auto px-5 py-4">
                <ReceiptRow
                  label={t("collectors.table.binName", {
                    defaultValue: "Bin",
                  })}
                  value={receipt.bin?.name || receipt.binId}
                  strong
                />
                <ReceiptRow
                  label={t("collectors.table.binLocation", {
                    defaultValue: "Location",
                  })}
                  value={
                    receipt.bin?.locationName || receipt.bin?.district || "—"
                  }
                />
                {receipt.bin?.district && receipt.bin?.locationName && (
                  <ReceiptRow
                    label={t("common.district", { defaultValue: "District" })}
                    value={receipt.bin.district}
                  />
                )}
                <ReceiptRow
                  label={t("collectors.table.collector", {
                    defaultValue: "Collector",
                  })}
                  value={receipt.collector?.name || "—"}
                  strong
                />
                <ReceiptRow
                  label={t("collectors.table.phone", {
                    defaultValue: "Phone",
                  })}
                  value={receipt.collector?.phone || "—"}
                />
                <ReceiptRow
                  label={t("collectors.table.fillBefore", {
                    defaultValue: "Fill before",
                  })}
                  value={`${Number(receipt.fillLevelBefore)}%`}
                />
                <ReceiptRow
                  label={t("collectors.table.collectedAt", {
                    defaultValue: "Collected at",
                  })}
                  value={formatDate(receipt.collectedAt, i18n.language)}
                />

                {/* Emphasized total — separated with a heavier dashed rule
                    instead of blending into the rest of the row list. */}
                <div className="mt-2 flex items-baseline justify-between border-t-2 border-dashed border-slate-300 pt-3 dark:border-slate-600">
                  <span className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {t("collectors.table.paid", { defaultValue: "Total Paid" })}
                  </span>
                  <span className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
                    {receipt.paidAmount != null && receipt.paidAmount !== ""
                      ? `$${Number(receipt.paidAmount).toFixed(2)}`
                      : "—"}
                  </span>
                </div>

                {receipt.notes?.trim() && (
                  <div className="mt-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/80">
                    <p className="m-0 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                      {t("collectors.table.notes", { defaultValue: "Notes" })}
                    </p>
                    <p className="m-0 mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {receipt.notes}
                    </p>
                  </div>
                )}
              </div>

              <div className="shrink-0 border-t border-slate-100 px-5 py-3 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setReceipt(null)}
                  className="w-full cursor-pointer rounded-xl border-none bg-emerald-700 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-600"
                >
                  {t("common.close", { defaultValue: "Close" })}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
