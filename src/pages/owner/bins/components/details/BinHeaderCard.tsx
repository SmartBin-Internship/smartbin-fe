import React from "react";
import { useTranslation } from "react-i18next";
import { MapPin } from "lucide-react";
import type { BinCard } from "../../../../../types/bin";
import { detailsStatusConfig } from "../../utils/detailsStatusConfig";

interface BinHeaderCardProps {
  bin: BinCard;
}

export const BinHeaderCard: React.FC<BinHeaderCardProps> = ({ bin }) => {
  const { t } = useTranslation();
  const cfg = detailsStatusConfig[bin.status];

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-slate-700 dark:bg-[#1E293B]">
      <div>
        <h1 className="m-0 text-xl font-bold text-slate-900 dark:text-slate-100 sm:text-2xl">
          {bin.name}
        </h1>
        <p className="m-0 mt-1 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
          {bin.location}
        </p>
        {bin.district && (
          <p className="m-0 mt-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            {t("common.district", { defaultValue: "District" })}: {bin.district}
          </p>
        )}
      </div>
      <span
        className={`rounded-xl border px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider ${cfg.badge}`}
      >
        {t("binDetails.status")}: {t(cfg.labelKey)}
      </span>
    </div>
  );
};
