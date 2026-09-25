import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useAlerts } from "./hooks/useAlerts";
import { AlertsKpiGrid } from "./components/AlertsKpiGrid";
import {
  AlertFilterChips,
  type AlertFilter,
} from "./components/AlertFilterChips";
import { AlertCard } from "./components/AlertCard";
import { AlertsPagination } from "./components/AlertsPagination";
import { mapBackendType } from "./utils/alertsHelpers";

const PAGE_SIZE = 7;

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

  const unresolvedCount = visibleAlerts.filter((a) => !a.isResolved).length;
  const offlineCount = visibleAlerts.filter(
    (a) => mapBackendType(a) === "offline",
  ).length;
  const criticalCount = visibleAlerts.filter(
    (a) => mapBackendType(a) === "critical",
  ).length;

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

      <AlertsKpiGrid
        unresolvedCount={unresolvedCount}
        offlineCount={offlineCount}
        criticalCount={criticalCount}
        totalCount={visibleAlerts.length}
      />

      <AlertFilterChips filter={filter} onChange={setFilter} />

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

            {pageItems.map((alert, i) => (
              <AlertCard
                key={alert.id}
                alert={alert}
                index={i}
                seen={seen}
                resolvingId={resolvingId}
                language={i18n.language}
                onMarkSeen={markSeen}
                onClear={handleClear}
              />
            ))}
          </div>

          {filtered.length > 0 && (
            <AlertsPagination
              page={safePage}
              totalPages={totalPages}
              onPrev={goPrev}
              onNext={goNext}
              onPage={setPage}
            />
          )}
        </>
      )}
    </motion.div>
  );
};
