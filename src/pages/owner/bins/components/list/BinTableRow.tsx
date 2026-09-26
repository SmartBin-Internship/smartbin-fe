import React from "react";
import { useTranslation } from "react-i18next";
import { Eye, Loader2, Wrench } from "lucide-react";
import type { BinCard } from "../../../../../types/bin";
import { statusConfig } from "../../utils/statusConfig";
import { batteryTextColor } from "../../utils/batteryHelpers";
import { BatteryLevelIcon } from "./BatteryLevelIcon";

interface BinTableRowProps {
  bin: BinCard;
  reporting: boolean;
  onViewDetails: (id: string) => void;
  onReportIssue: (id: string) => void;
}

export const BinTableRow: React.FC<BinTableRowProps> = ({
  bin,
  reporting,
  onViewDetails,
  onReportIssue,
}) => {
  const { t } = useTranslation();
  const cfg = statusConfig[bin.status];

  return (
    <tr className="transition-colors duration-150 hover:bg-slate-50 dark:hover:bg-slate-800/40">
      <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-100">
        {bin.name}
      </td>
      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
        {bin.location}
      </td>
      <td className="px-4 py-3 font-medium text-emerald-700 dark:text-emerald-400">
        {bin.district || "—"}
      </td>
      <td className="px-4 py-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ${cfg.bg} ${cfg.text}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${cfg.bar}`} />
          {t(cfg.labelKey)}
        </span>
      </td>
      <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-100">
        {bin.fill !== null ? `${bin.fill}%` : t("common.na")}
      </td>
      <td className="px-4 py-3 font-semibold">
        <span
          className={`inline-flex items-center gap-1.5 ${batteryTextColor(bin.battery)}`}
        >
          <BatteryLevelIcon level={bin.battery} size={16} />
          {bin.battery !== null ? `${bin.battery}%` : t("common.na")}
        </span>
      </td>
      <td className="px-4 py-3 text-slate-500">{bin.lastUpdated}</td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onViewDetails(bin.id)}
            aria-label={t("bins.viewDetails")}
            className="cursor-pointer rounded-lg border-none bg-transparent p-1.5 text-slate-500 transition duration-150 hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-slate-700"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={reporting}
            onClick={() => onReportIssue(bin.id)}
            aria-label={t("bins.reportIssue", {
              defaultValue: "Report Issue",
            })}
            className="cursor-pointer rounded-lg border-none bg-transparent p-1.5 text-slate-500 transition duration-150 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-60 dark:hover:bg-emerald-950/30"
          >
            {reporting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Wrench className="h-4 w-4" />
            )}
          </button>
        </div>
      </td>
    </tr>
  );
};
