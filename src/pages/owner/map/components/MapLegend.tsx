import React from "react";
import { useTranslation } from "react-i18next";

export const MapLegend: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="absolute bottom-3 left-3 z-[500] flex max-w-[calc(100%-1.5rem)] flex-wrap gap-2 rounded-xl bg-white/95 px-3 py-2 text-[11px] shadow-md dark:bg-[#1E293B]/95">
      <span className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
        {t("common.available")}
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-amber-600" />
        {t("common.warning")}
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />
        {t("common.full")}
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
        {t("common.offline")}
      </span>
    </div>
  );
};
