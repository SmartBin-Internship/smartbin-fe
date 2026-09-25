import React from "react";
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2, WifiOff, Wrench } from "lucide-react";
import { useBinDetails } from "./hooks/useBinDetails";
import { BinHeaderCard } from "./components/details/BinHeaderCard";
import { StatusBanner } from "./components/details/StatusBanner";
import { FillLevelRing } from "./components/details/FillLevelRing";
import { FillHistory7dChart } from "./components/details/FillHistory7dChart";
import { BatteryCard } from "./components/details/BatteryCard";
import { LocationCard } from "./components/details/LocationCard";
import { RecentReadingsTable } from "./components/details/RecentReadingsTable";
import { HardwareCard } from "./components/details/HardwareCard";
import { ThresholdsCard } from "./components/details/ThresholdsCard";
import { BinHistoryTable } from "./components/details/BinHistoryTable";

export const BinDetailsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { id } = useParams<{ id: string }>();

  const {
    raw,
    bin,
    loading,
    error,
    history,
    historyLoading,
    historyError,
    readings,
    readingsLoading,
    readingsError,
    loadHistory,
    loadReadings,
  } = useBinDetails(id);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center gap-2 text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin" />
        {t("binDetails.loadingBin")}
      </div>
    );
  }

  if ((error && !bin) || !bin || !raw) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="m-0 text-slate-500 dark:text-slate-400">
          {error || t("binDetails.binNotFound")}
        </p>
        <Link
          to="/owner/bins"
          className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-[#1E293B] dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("binDetails.backToBins")}
        </Link>
      </div>
    );
  }

  const showReportIssue =
    bin.status === "full" ||
    bin.status === "offline" ||
    bin.status === "warning" ||
    (bin.battery !== null && bin.battery < 30);

  return (
    <motion.div
      className="space-y-6 text-left"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/owner/bins"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 hover:text-emerald-600 dark:border-slate-700 dark:bg-[#1E293B] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-emerald-400"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t("binDetails.myBins")}</span>
        </Link>

        {showReportIssue && (
          <Link
            to={`/owner/maintenance?binId=${encodeURIComponent(bin.id)}`}
            className="inline-flex items-center gap-1.5 rounded-xl border-none bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800"
          >
            <Wrench className="h-3.5 w-3.5" />
            {t("maintenance.reportIssue")}
          </Link>
        )}
      </div>

      <BinHeaderCard bin={bin} />

      <StatusBanner bin={bin} />

      {/* Row 1: Fill · 7d history · Battery */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <FillLevelRing bin={bin} />
        <FillHistory7dChart
          readings={readings}
          readingsLoading={readingsLoading}
          readingsError={readingsError}
          raw={raw}
          language={i18n.language}
          onRetry={() => void loadReadings()}
        />
        <BatteryCard bin={bin} />
      </div>

      {/* Row 2: Map + Recent readings */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <LocationCard bin={bin} />
        <RecentReadingsTable
          readings={readings}
          readingsLoading={readingsLoading}
          readingsError={readingsError}
          raw={raw}
          language={i18n.language}
        />
      </div>

      {/* Row 3: Hardware + Thresholds */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <HardwareCard raw={raw} bin={bin} />
        <ThresholdsCard raw={raw} />
      </div>

      {/* Row 4: Combined Alert + Maintenance history */}
      <BinHistoryTable
        history={history}
        historyLoading={historyLoading}
        historyError={historyError}
        language={i18n.language}
        onRetry={() => void loadHistory()}
      />

      {raw.status === null && (
        <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-800/40">
          <WifiOff className="h-4 w-4 shrink-0 text-slate-400" />
          {t("binDetails.sensorNotAvailable")}
        </div>
      )}
    </motion.div>
  );
};
