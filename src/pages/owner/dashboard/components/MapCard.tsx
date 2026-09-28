import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Radio, ChevronDown, ChevronUp } from "lucide-react";
import { OSMMap } from "../../../../components/map/OSMMap";
import type { BinCard } from "../../../../types/bin";
import { useTheme } from "../../../../contexts/themeContext";

function shortenLocation(location: string): string {
  const text = (location || "").trim();
  if (!text) return "";
  const parts = text.split(/\s*[•·]\s*|\s+-\s+/);
  const head = parts[0]?.trim() || text;
  return head.length > 24 ? `${head.slice(0, 22)}…` : head;
}

/** Composes "Khan A, Khan B +1 more" from a list of bins. */
function formatLocations(affectedBins: BinCard[]) {
  const short = affectedBins
    .map((b) => shortenLocation(b.location))
    .filter(Boolean);

  const shown = short.slice(0, 2);
  const extra = short.length - shown.length;

  return extra > 0 ? `${shown.join(", ")} +${extra} more` : shown.join(", ");
}

interface MapCardProps {
  bins: BinCard[];
  loading: boolean;
  fullBins: BinCard[];
  offlineBins: BinCard[];
  warningBins: BinCard[];
}

export const MapCard: React.FC<MapCardProps> = ({
  bins,
  loading,
  fullBins,
  offlineBins,
  warningBins,
}) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [telemetryOpen, setTelemetryOpen] = useState(false);

  const telemetryMessage = loading
    ? "Checking the latest bin status..."
    : fullBins.length > 0
      ? `${fullBins.length} bin${fullBins.length === 1 ? "" : "s"} need collection: ${formatLocations(fullBins)}.`
      : offlineBins.length > 0
        ? `${offlineBins.length} bin${offlineBins.length === 1 ? "" : "s"} offline: ${formatLocations(offlineBins)}.`
        : warningBins.length > 0
          ? `${warningBins.length} bin${warningBins.length === 1 ? "" : "s"} nearing capacity: ${formatLocations(warningBins)}.`
          : "All bins are online and operating normally.";

  return (
    <div className="flex h-[380px] flex-col overflow-hidden rounded-2xl border border-slate-200 shadow-sm dark:border-slate-700 sm:h-[460px] lg:col-span-4 lg:h-auto lg:min-h-[560px]">
      <div
        className={`flex shrink-0 flex-col gap-2 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 ${
          theme === "dark"
            ? "border-slate-800 bg-slate-900"
            : "border-slate-200 bg-white"
        }`}
      >
        <div>
          <h3
            className={`m-0 flex items-center gap-2 text-sm font-bold sm:text-base ${
              theme === "dark" ? "text-white" : "text-slate-800"
            }`}
          >
            <MapPin className="h-4 w-4 text-emerald-500" />
            Cambodia Smartbin Map
          </h3>
          <p
            className={`m-0 mt-0.5 text-[11px] ${
              theme === "dark" ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Live status of your bins across the network
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          {[
            { label: t("common.available"), color: "bg-emerald-500" },
            { label: t("common.warning"), color: "bg-amber-500" },
            { label: t("common.full"), color: "bg-rose-500" },
            { label: t("common.offline"), color: "bg-slate-400" },
          ].map((item) => (
            <span
              key={item.label}
              className={`flex items-center gap-1.5 text-xs font-semibold ${
                theme === "dark" ? "text-slate-300" : "text-slate-600"
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${item.color}`} />
              {item.label}
            </span>
          ))}
        </div>
      </div>

      <div className="relative min-h-0 flex-1">
        <OSMMap bins={bins} />
        <div className="absolute left-3 top-3 w-[min(250px,calc(100%-1.5rem))] rounded-xl border border-slate-200 bg-white p-3 text-slate-900 shadow-lg backdrop-blur-md dark:border-slate-700 dark:bg-black dark:text-white">
          <button
            type="button"
            onClick={() => setTelemetryOpen((v) => !v)}
            className="flex w-full cursor-pointer items-center justify-between gap-3 border-none bg-transparent p-0 text-left"
            aria-expanded={telemetryOpen}
          >
            <p className="m-0 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-red-600 dark:text-red-400">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-300 opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
              </span>
              Live telemetry
            </p>
            <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
              <Radio className="h-3.5 w-3.5" />
              {telemetryOpen ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </span>
          </button>
          <AnimatePresence initial={false}>
            {telemetryOpen && (
              <motion.div
                key="telemetry-body"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="overflow-hidden"
              >
                <div className="mt-2.5 border-t border-slate-200 pt-2.5 dark:border-slate-800">
                  <p className="m-0 text-xs font-semibold leading-relaxed text-slate-700 dark:text-slate-200">
                    {telemetryMessage}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          {!telemetryOpen && (
            <p className="m-0 mt-1.5 truncate text-[10px] font-medium text-slate-500 dark:text-slate-400">
              {telemetryMessage}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
