import React from "react";
import { useTranslation } from "react-i18next";
import { AlertCircle, Calendar, Eye, MapPin, Phone } from "lucide-react";
import type { CollectionLog } from "../../../../types/collection-log";
import { formatDate } from "../utils/collectorsHelpers";
import { CollectorsPagination } from "./CollectorsPagination";

interface CollectionHistoryTableProps {
  logs: CollectionLog[];
  page: number;
  pageLogs: CollectionLog[];
  totalPages: number;
  language: string;
  rangeStart: number;
  rangeEnd: number;
  onPrev: () => void;
  onNext: () => void;
  onPage: (page: number) => void;
  onView: (log: CollectionLog) => void;
}

export const CollectionHistoryTable: React.FC<CollectionHistoryTableProps> = ({
  logs,
  page,
  pageLogs,
  totalPages,
  language,
  rangeStart,
  rangeEnd,
  onPrev,
  onNext,
  onPage,
  onView,
}) => {
  const { t } = useTranslation();

  if (logs.length === 0) {
    return (
      <div className="p-12 text-center">
        <Calendar className="mx-auto mb-3 h-10 w-10 text-slate-300 dark:text-slate-600" />
        <p className="m-0 text-sm font-semibold text-slate-800 dark:text-slate-200">
          {t("collectors.emptyTitle", {
            defaultValue: "No collections yet",
          })}
        </p>
        <p className="m-0 mt-1 text-xs text-slate-500 dark:text-slate-400">
          {t("collectors.emptyDesc", {
            defaultValue:
              "When a collector empties your bins, the history will appear here.",
          })}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[15px]">
          <thead className="bg-slate-50/80 dark:bg-slate-800/50">
            <tr>
              <th className="px-4 py-3 font-semibold text-slate-600 dark:text-slate-400">
                {t("collectors.table.binName", { defaultValue: "Bin Name" })}
              </th>
              <th className="px-4 py-3 font-semibold text-slate-600 dark:text-slate-400">
                {t("collectors.table.collector", {
                  defaultValue: "Collector",
                })}
              </th>
              <th className="px-4 py-3 font-semibold text-slate-600 dark:text-slate-400">
                {t("collectors.table.phone", { defaultValue: "Phone" })}
              </th>
              <th className="px-4 py-3 font-semibold text-slate-600 dark:text-slate-400">
                {t("collectors.table.binLocation", {
                  defaultValue: "Location",
                })}
              </th>
              <th className="px-4 py-3 font-semibold text-slate-600 dark:text-slate-400">
                {t("collectors.table.fillBefore", {
                  defaultValue: "Fill %",
                })}
              </th>
              <th className="px-4 py-3 font-semibold text-slate-600 dark:text-slate-400">
                {t("collectors.table.collectedAt", {
                  defaultValue: "Collected At",
                })}
              </th>
              <th className="px-4 py-3 text-center font-semibold text-slate-600 dark:text-slate-400">
                {t("collectors.table.details", { defaultValue: "Details" })}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {pageLogs.map((log) => {
              const binName = log.bin?.name || log.binId || "—";
              const location = log.bin?.locationName || null;
              const district = log.bin?.district || null;

              return (
                <tr
                  key={log.id}
                  className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <td className="px-4 py-4 font-semibold text-slate-800 dark:text-slate-100">
                    {binName}
                  </td>
                  <td className="px-4 py-4">
                    {log.collector ? (
                      <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400">
                          {log.collector.name.charAt(0)}
                        </div>
                        <span className="text-slate-700 dark:text-slate-200">
                          {log.collector.name}
                        </span>
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-600 dark:bg-amber-900/20 dark:text-amber-400">
                        <AlertCircle className="h-3 w-3" />
                        {t("collectors.unassigned", {
                          defaultValue: "Unassigned",
                        })}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    {log.collector?.phone ? (
                      <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-slate-400" />
                        {log.collector.phone}
                      </div>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-500">
                        —
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    {location || district ? (
                      <div className="flex max-w-[200px] flex-col gap-0.5 text-slate-700 dark:text-slate-300">
                        {location && (
                          <div className="flex items-center gap-1.5 truncate">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-slate-400" />
                            <span className="truncate">{location}</span>
                          </div>
                        )}
                        {district && (
                          <span className="pl-5 text-[13px] font-semibold text-emerald-700 dark:text-emerald-400">
                            {district}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-500">
                        —
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-1 text-[13px] font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                      {Number(log.fillLevelBefore)}%
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-slate-600 dark:text-slate-300">
                    {formatDate(log.collectedAt, language)}
                  </td>
                  <td className="px-4 py-4 text-center">
                    <button
                      type="button"
                      onClick={() => onView(log)}
                      title={t("collectors.viewDetails", {
                        defaultValue: "View details",
                      })}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] font-semibold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-400"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden />
                      {t("common.view", { defaultValue: "View" })}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer strip: range (left) + pagination (right) */}
      <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-3 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between">
        <p className="m-0 text-[13px] text-slate-500 dark:text-slate-400">
          Showing{" "}
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            {rangeStart}–{rangeEnd}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            {logs.length}
          </span>
        </p>
        <CollectorsPagination
          page={page}
          totalPages={totalPages}
          onPrev={onPrev}
          onNext={onNext}
          onPage={onPage}
        />
      </div>
    </>
  );
};
