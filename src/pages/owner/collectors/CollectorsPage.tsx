import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, Loader2 } from "lucide-react";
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

      <CollectorsKpiGrid logs={logs} language={i18n.language} />

      <CollectionHistoryTable
        logs={logs}
        page={safePage}
        pageLogs={pageLogs}
        totalPages={totalPages}
        language={i18n.language}
        onPrev={goPrev}
        onNext={goNext}
        onPage={setPage}
        onView={setDetail}
      />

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
