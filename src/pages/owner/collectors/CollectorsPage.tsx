import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, Calendar, Loader2 } from "lucide-react";
import type { CollectionLog } from "../../../types/collection-log";
import { useCollections } from "./hooks/useCollections";
import { CollectorsKpiGrid } from "./components/CollectorsKpiGrid";
import { CollectionHistoryTable } from "./components/CollectionHistoryTable";
import { CollectionDetailModal } from "./components/CollectionDetailModal";

const PAGE_SIZE = 7;

export const CollectorsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { logs, loading, error } = useCollections();
  const [detail, setDetail] = useState<CollectionLog | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [logs.length]);

  const totalPages = Math.max(1, Math.ceil(logs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageLogs = logs.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const goPrev = () => setPage((current) => Math.max(1, current - 1));
  const goNext = () => setPage((current) => Math.min(totalPages, current + 1));

  // Footer range: "Showing 1–7 of 42"
  const rangeStart = logs.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, logs.length);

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
        <h1 className="m-0 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
          {t("collectors.title", { defaultValue: "Collection History" })}
        </h1>
        <p className="m-0 mt-1.5 text-sm text-slate-500 dark:text-slate-400">
          {t("collectors.subtitle", {
            defaultValue:
              "Collections recorded for your bins by city collectors and staff",
          })}
        </p>
      </div>

      <CollectorsKpiGrid logs={logs} language={i18n.language} />

      {/* Collection history card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-[#1E293B]">
        {/* Header strip */}
        <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-3.5 dark:border-slate-700">
          <Calendar className="h-4 w-4 text-emerald-600" />
          <h3 className="m-0 text-sm font-bold text-slate-800 dark:text-slate-100">
            {t("collectors.historyTitle", {
              defaultValue: "Collection History",
            })}
          </h3>
        </div>

        {/* Body */}
        <CollectionHistoryTable
          logs={logs}
          page={safePage}
          pageLogs={pageLogs}
          totalPages={totalPages}
          language={i18n.language}
          rangeStart={rangeStart}
          rangeEnd={rangeEnd}
          onPrev={goPrev}
          onNext={goNext}
          onPage={setPage}
          onView={setDetail}
        />
      </div>

      {/*
        Intentional: owner portal does not show paidAmount.
      */}
      <AnimatePresence>
        {detail && (
          <CollectionDetailModal
            log={detail}
            language={i18n.language}
            onClose={() => setDetail(null)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};
