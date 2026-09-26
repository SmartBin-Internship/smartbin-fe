import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useDashboardBins } from "./hooks/useDashboardBins";
import { KpiGrid } from "./components/KpiGrid";
import { MapCard } from "./components/MapCard";
import { NeedsAttentionCard } from "./components/NeedsAttentionCard";
import { IndividualStatusSection } from "./components/IndividualStatusSection";

const MAX_ATTENTION = 5;

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const { bins, loading, error, refreshError, load } = useDashboardBins();
  const [sortFillDescending, setSortFillDescending] = useState(true);

  const stats = {
    total: bins.length,
    available: bins.filter((b) => b.status === "available").length,
    warning: bins.filter((b) => b.status === "warning").length,
    full: bins.filter((b) => b.status === "full").length,
    offline: bins.filter((b) => b.status === "offline").length,
  };

  const needsAttentionAll = bins.filter((b) =>
    ["full", "warning", "offline"].includes(b.status),
  );
  const needsAttention = needsAttentionAll.slice(0, MAX_ATTENTION);
  const attentionExtra = Math.max(0, needsAttentionAll.length - MAX_ATTENTION);
  const individualBins = [...bins]
    .sort((a, b) => {
      const firstFill = a.fill ?? -1;
      const secondFill = b.fill ?? -1;
      return sortFillDescending
        ? secondFill - firstFill
        : firstFill - secondFill;
    })
    .slice(0, 4);

  const fullBins = bins.filter((bin) => bin.status === "full");
  const offlineBins = bins.filter((bin) => bin.status === "offline");
  const warningBins = bins.filter((bin) => bin.status === "warning");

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
            {t("dashboard.title")}
          </h1>
          <p className="m-0 mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            {t("dashboard.subtitle")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/owner/bins")}
          className="flex cursor-pointer items-center gap-1.5 self-start rounded-xl border-none bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800 active:scale-[0.98] dark:bg-emerald-600"
        >
          {t("dashboard.viewMyBins")} <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-900/20 dark:text-rose-300">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void load(false)}
            className="cursor-pointer border-none bg-transparent text-xs font-semibold underline"
          >
            {t("common.retry")}
          </button>
        </div>
      )}

      {refreshError && !error && (
        <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-300">
          <span>{refreshError}</span>
          <button
            type="button"
            onClick={() => void load(false)}
            className="cursor-pointer border-none bg-transparent font-semibold underline"
          >
            {t("common.retry")}
          </button>
        </div>
      )}

      <KpiGrid stats={stats} loading={loading} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-6 lg:items-stretch">
        <MapCard
          bins={bins}
          loading={loading}
          fullBins={fullBins}
          offlineBins={offlineBins}
          warningBins={warningBins}
        />

        <NeedsAttentionCard
          needsAttention={needsAttention}
          needsAttentionAll={needsAttentionAll}
          attentionExtra={attentionExtra}
          loading={loading}
        />
      </div>

      <IndividualStatusSection
        individualBins={individualBins}
        loading={loading}
        error={error}
        sortFillDescending={sortFillDescending}
        onToggleSort={() => setSortFillDescending((current) => !current)}
      />
    </motion.div>
  );
};
