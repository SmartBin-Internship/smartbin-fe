import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import type { BinStatusType } from "../../../types/bin";
import { useBins } from "./hooks/useBins";
import { ViewToggle } from "./components/list/ViewToggle";
import { StatusFilterChips } from "./components/list/StatusFilterChips";
import { BinGridCard } from "./components/list/BinGridCard";
import { BinTable } from "./components/list/BinTable";
import { EmptyState } from "./components/list/EmptyState";

export const BinsPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const textQuery = (searchParams.get("q") || "").trim().toLowerCase();

  const [view, setView] = useState<"grid" | "table">("grid");
  const [filter, setFilter] = useState<"all" | BinStatusType>("all");
  const [navigatingId, setNavigatingId] = useState<string | null>(null);
  const reportTimerRef = useRef<number | null>(null);

  const { bins, loading, error } = useBins();

  const clearReportTimer = useCallback(() => {
    if (reportTimerRef.current != null) {
      window.clearTimeout(reportTimerRef.current);
      reportTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearReportTimer();
  }, [clearReportTimer]);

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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="m-0 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
            {t("bins.title")}
          </h1>
          <p className="m-0 mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            {t("bins.subtitle")}
            {textQuery ? (
              <span className="ml-1 text-emerald-600">
                {t("bins.filteredBy", { query: searchParams.get("q") })}
              </span>
            ) : null}
          </p>
        </div>
        <ViewToggle view={view} onChange={setView} />
      </div>

      <StatusFilterChips filter={filter} counts={counts} onChange={setFilter} />

      {filtered.length === 0 && (
        <EmptyState
          filter={filter}
          textQuery={!!textQuery}
          rawQuery={searchParams.get("q")}
        />
      )}

      {view === "grid" && filtered.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {filtered.map((bin, i) => (
            <BinGridCard
              key={bin.id}
              bin={bin}
              index={i}
              reporting={navigatingId === bin.id}
              onViewDetails={goDetails}
              onReportIssue={goReportIssue}
            />
          ))}
        </div>
      )}

      {view === "table" && filtered.length > 0 && (
        <BinTable
          bins={filtered}
          navigatingId={navigatingId}
          onViewDetails={goDetails}
          onReportIssue={goReportIssue}
        />
      )}
    </motion.div>
  );
};
