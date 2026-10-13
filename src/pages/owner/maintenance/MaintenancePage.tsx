import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Wrench } from "lucide-react";
import type { MaintenanceStatus } from "../../../types/maintenance";
import { useMaintenanceData } from "./hooks/useMaintenanceData";
import { PAGE_SIZE } from "./utils/maintenanceHelpers";
import { MaintenanceKpiGrid } from "./components/MaintenanceKpiGrid";
import { StatusFilterChips } from "./components/StatusFilterChips";
import { RequestsTable } from "./components/RequestsTable";
import { ReportIssueModal } from "./components/ReportIssueModal";
import { DetailModal } from "./components/DetailModal";

export const MaintenancePage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const {
    requests,
    bins,
    loading,
    error,
    binsError,
    modalOpen,
    submitting,
    submittedSuccessfully,
    formError,
    formSuccess,
    form,
    setForm,
    detail,
    setDetail,
    openModal,
    closeModal,
    handleSubmit,
    binName,
    binLoc,
    load,
  } = useMaintenanceData();

  const [filter, setFilter] = useState<"all" | MaintenanceStatus>("all");
  const [page, setPage] = useState(1);

  const filtered =
    filter === "all" ? requests : requests.filter((r) => r.status === filter);

  useEffect(() => {
    setPage(1);
  }, [filter, requests.length]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRequests = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );
  const goPrev = () => setPage((current) => Math.max(1, current - 1));
  const goNext = () => setPage((current) => Math.min(totalPages, current + 1));

  // Footer range: "Showing 1–8 of 42"
  const rangeStart = filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, filtered.length);

  const counts = {
    pending: requests.filter((r) => r.status === "pending").length,
    in_progress: requests.filter((r) => r.status === "in_progress").length,
    completed: requests.filter((r) => r.status === "completed").length,
    total: requests.length,
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString(i18n.language, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return iso;
    }
  };

  const formatDateTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleString(i18n.language, {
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

  const formatRelative = (iso: string) => {
    const date = new Date(iso);
    const diffMs = Date.now() - date.getTime();
    const mins = Math.floor(diffMs / 60000);
    const hours = Math.floor(diffMs / 3600000);
    const days = Math.floor(diffMs / 86400000);
    if (mins < 1) return t("common.justNow") || "Just now";
    if (mins < 60) return `${mins}m`;
    if (hours < 24) return `${hours}h`;
    if (days < 30) return `${days}d`;
    return formatDate(iso);
  };

  // Re-derive statusConfig using the helper to avoid an extra import name clash
  const statusConfig = {
    pending: {
      labelKey: "maintenance.status.pending",
      color: "text-rose-600 dark:text-rose-400",
      bg: "bg-rose-50 dark:bg-rose-900/25",
      dot: "bg-rose-500",
    },
    in_progress: {
      labelKey: "maintenance.status.inProgress",
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-50 dark:bg-amber-900/25",
      dot: "bg-amber-500",
    },
    completed: {
      labelKey: "maintenance.status.completed",
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-50 dark:bg-emerald-900/25",
      dot: "bg-emerald-500",
    },
  } as const;

  const bannerError = error || binsError;

  return (
    <motion.div
      className="space-y-6 text-left"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="m-0 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
            {t("maintenance.title")}
          </h1>
          <p className="m-0 mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            {t("maintenance.subtitle")}
          </p>
        </div>
        <button
          type="button"
          onClick={openModal}
          disabled={(bins.length === 0 && !loading) || !!binsError}
          className="flex cursor-pointer items-center gap-1.5 self-start rounded-xl border-none bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" /> {t("maintenance.reportIssue")}
        </button>
      </div>

      {bannerError && (
        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-900/20 dark:text-rose-300">
          <span>{bannerError}</span>
          <button
            type="button"
            onClick={() => void load()}
            className="cursor-pointer border-none bg-transparent text-xs font-semibold underline"
          >
            {t("common.retry")}
          </button>
        </div>
      )}

      <MaintenanceKpiGrid counts={counts} loading={loading} />

      {/* Requests list card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-[#1E293B]">
        {/* Header strip: title (left) + filter chips (right) */}
        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="m-0 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
            <Wrench className="h-4 w-4 text-emerald-600" />
            {t("maintenance.recentLogs")}
          </h3>
          <StatusFilterChips
            filter={filter}
            counts={counts}
            onChange={setFilter}
          />
        </div>

        {/* Body: table + footer */}
        <RequestsTable
          pageRequests={pageRequests}
          filteredLength={filtered.length}
          loading={loading}
          page={safePage}
          totalPages={totalPages}
          language={i18n.language}
          binName={binName}
          binLoc={binLoc}
          statusConfig={statusConfig}
          formatDate={formatDate}
          formatRelative={formatRelative}
          onView={setDetail}
          onPrev={goPrev}
          onNext={goNext}
          onPage={setPage}
          rangeStart={rangeStart}
          rangeEnd={rangeEnd}
        />
      </div>

      <AnimatePresence>
        {modalOpen && (
          <ReportIssueModal
            bins={bins}
            binsError={binsError}
            form={form}
            setForm={setForm}
            formError={formError}
            formSuccess={formSuccess}
            submitting={submitting}
            submittedSuccessfully={submittedSuccessfully}
            onClose={closeModal}
            onSubmit={handleSubmit}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {detail && (
          <DetailModal
            detail={detail}
            binName={binName}
            binLoc={binLoc}
            formatDateTime={formatDateTime}
            onClose={() => setDetail(null)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};
