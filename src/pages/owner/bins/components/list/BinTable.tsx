import React from "react";
import { useTranslation } from "react-i18next";
import type { BinCard } from "../../../../../types/bin";
import { BinTableRow } from "./BinTableRow";

interface BinTableProps {
  bins: BinCard[];
  navigatingId: string | null;
  onViewDetails: (id: string) => void;
  onReportIssue: (id: string) => void;
}

export const BinTable: React.FC<BinTableProps> = ({
  bins,
  navigatingId,
  onViewDetails,
  onReportIssue,
}) => {
  const { t } = useTranslation();

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-[#1E293B]">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50">
            <tr>
              <th className="px-4 py-3 font-semibold text-slate-500">
                {t("common.name")}
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500">
                {t("common.location")}
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500">
                {t("common.district", { defaultValue: "District" })}
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500">
                {t("common.status")}
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500">
                {t("common.fill")}
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500">
                {t("common.battery")}
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500">
                {t("common.updated")}
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500">
                {t("common.actions")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {bins.map((bin) => (
              <BinTableRow
                key={bin.id}
                bin={bin}
                reporting={navigatingId === bin.id}
                onViewDetails={onViewDetails}
                onReportIssue={onReportIssue}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
