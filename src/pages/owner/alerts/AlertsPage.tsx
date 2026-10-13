import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { BellRing, Loader2 } from "lucide-react";
import { useAlerts } from "./hooks/useAlerts";
import { AlertsKpiGrid } from "./components/AlertsKpiGrid";
import {
  AlertFilterChips,
  type AlertFilter,
} from "./components/AlertFilterChips";
import { AlertCard } from "./components/AlertCard";
import { AlertsPagination } from "./components/AlertsPagination";
import { mapBackendType } from "./utils/alertsHelpers";

const PAGE_SIZE = 8;

export const AlertsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const {
    alerts,
    dismissed,
    seen,
    loading,
    error,
    resolvingId,
    markSeen,
    handleClear,
  } = useAlerts();

  const [filter, setFilter] = useState<AlertFilter>("all");
  const [page, setPage] = useState(1);

  // Reset to page 1 when filter changes
  useEffect(() => {
    setPage(1);
  }, [filter]);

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

  // Footer range: "Showing 1–8 of 42"
  const rangeStart = filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, filtered.length);

  // Counts for the filter chips
  const counts = {
    all: visibleAlerts.length,
    unread: visibleAlerts.filter((a) => !a.isResolved && !seen.has(a.id))
      .length,
    critical: visibleAlerts.filter((a) => mapBackendType(a) === "critical")
      .length,
    warning: visibleAlerts.filter((a) => mapBackendType(a) === "warning")
      .length,
    offline: visibleAlerts.filter((a) => mapBackendType(a) === "offline")
      .length,
  };

  const unresolvedCount = visibleAlerts.filter((a) => !a.isResolved).length;
  const offlineCount = counts.offline;
  const criticalCount = counts.critical;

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
        <h1 className="m-0 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
          {t("alerts.title")}
        </h1>
        <p className="m-0 mt-1.5 text-sm text-slate-500 dark:text-slate-400">
          {t("alerts.subtitle")}
        </p>
      </div>

      <AlertsKpiGrid
        unresolvedCount={unresolvedCount}
        offlineCount={offlineCount}
        criticalCount={criticalCount}
        totalCount={visibleAlerts.length}
      />

      {/* Alerts list card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-[#1E293B]">
        {/* Header strip: title (left) + filter chips (right) */}
        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="m-0 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
            <BellRing className="h-4 w-4 text-emerald-600" />
            {t("alerts.title")}
          </h3>
          <AlertFilterChips
            filter={filter}
            onChange={setFilter}
            counts={counts}
          />
        </div>

        {/* Body */}
        {loading && (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500 dark:text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin" /> {t("common.loading")}
          </div>
        )}

        {error && (
          <div className="m-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-900/20 dark:text-rose-300">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            {pageItems.length === 0 ? (
              <div className="px-5 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                {t("alerts.noAlerts")}
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-700">
                {pageItems.map((alert, i) => (
                  <li key={alert.id}>
                    <AlertCard
                      alert={alert}
                      index={i}
                      seen={seen}
                      resolvingId={resolvingId}
                      language={i18n.language}
                      onMarkSeen={markSeen}
                      onClear={handleClear}
                    />
                  </li>
                ))}
              </ul>
            )}

            {/* Footer strip: range (left) + pagination (right) */}
            {filtered.length > 0 && (
              <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-3 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between">
                <p className="m-0 text-xs text-slate-500 dark:text-slate-400">
                  Showing{" "}
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {rangeStart}–{rangeEnd}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {filtered.length}
                  </span>
                </p>
                <AlertsPagination
                  page={safePage}
                  totalPages={totalPages}
                  onPrev={goPrev}
                  onNext={goNext}
                  onPage={setPage}
                />
              </div>
            )}
          </>
        )}
      </div>
    </motion.div>
  );
};
