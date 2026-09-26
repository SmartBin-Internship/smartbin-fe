import React from "react";
import { useTranslation } from "react-i18next";
import { AlertTriangle, Clock } from "lucide-react";
import type { BinCard } from "../../../../../types/bin";
import { detailsStatusConfig } from "../../utils/detailsStatusConfig";

interface StatusBannerProps {
  bin: BinCard;
}

export const StatusBanner: React.FC<StatusBannerProps> = ({ bin }) => {
  const { t } = useTranslation();
  const cfg = detailsStatusConfig[bin.status];

  return (
    <div
      className={`flex items-center gap-3 rounded-2xl border p-4 shadow-xs ${cfg.banner}`}
    >
      <AlertTriangle className={`h-5 w-5 shrink-0 ${cfg.bannerText}`} />
      <div className="flex-1">
        <p className={`m-0 text-xs font-semibold ${cfg.bannerText}`}>
          {t(cfg.messageKey)}
        </p>
      </div>
      <span className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
        <Clock className="h-3.5 w-3.5" />
        {t("binDetails.updated", { time: bin.lastUpdated })}
      </span>
    </div>
  );
};
