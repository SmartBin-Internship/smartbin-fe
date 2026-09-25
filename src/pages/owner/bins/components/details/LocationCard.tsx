import React from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { MapPin, Navigation } from "lucide-react";
import type { BinCard } from "../../../../../types/bin";
import { OSMMap } from "../../../../../components/map/OSMMap";

interface LocationCardProps {
  bin: BinCard;
}

export const LocationCard: React.FC<LocationCardProps> = ({ bin }) => {
  const { t } = useTranslation();
  const hasCoords = bin.latitude != null && bin.longitude != null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      whileHover={{ y: -2 }}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-[#1E293B]"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="m-0 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
          <MapPin className="h-4 w-4 text-emerald-600" />
          {t("binDetails.location")}
        </h3>
        {hasCoords && (
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${bin.latitude},${bin.longitude}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-700 shadow-xs transition hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-emerald-400 dark:hover:bg-slate-800"
          >
            <Navigation className="h-3 w-3" />
            {t("binDetails.directions", { defaultValue: "Directions" })}
          </a>
        )}
      </div>

      <div className="mb-4 rounded-xl bg-slate-50 p-3.5 text-sm dark:bg-slate-800/40">
        <p className="m-0 font-bold text-slate-800 dark:text-slate-100">
          {bin.location}
        </p>
        {bin.district && (
          <p className="m-0 mt-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            {t("common.district", { defaultValue: "District" })}: {bin.district}
          </p>
        )}
        {hasCoords ? (
          <p className="m-0 mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
            Lat: {bin.latitude!.toFixed(5)} • Long: {bin.longitude!.toFixed(5)}
          </p>
        ) : (
          <p className="m-0 mt-1 text-xs text-slate-400">
            {t("binDetails.gpsUnavailable", {
              defaultValue: "GPS coordinates unavailable",
            })}
          </p>
        )}
      </div>

      {hasCoords ? (
        <div className="h-[380px] w-full overflow-hidden rounded-xl sm:h-[420px]">
          <OSMMap bins={[bin]} />
        </div>
      ) : (
        <div className="flex h-[200px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-400 dark:border-slate-600 dark:bg-slate-800/40">
          {t("binDetails.mapUnavailable", {
            defaultValue: "Map unavailable — no GPS coordinates",
          })}
        </div>
      )}
    </motion.div>
  );
};
