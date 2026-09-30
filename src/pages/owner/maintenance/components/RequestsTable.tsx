import React from "react";
import { useTranslation } from "react-i18next";
import { Eye, Loader2, MapPin } from "lucide-react";
import type { MaintenanceRequest } from "../../../../types/maintenance";
import { RequestsPagination } from "./RequestsPagination";
import { ISSUE_TYPES } from "../utils/maintenanceHelpers";

// Map each issue type value to its icon (defined in ISSUE_TYPES)
const ISSUE_ICONS = Object.fromEntries(
  ISSUE_TYPES.map(({ value, icon }) => [value, icon]),
) as Record<string, React.ElementType>;

interface RequestsTableProps {
  pageRequests: MaintenanceRequest[];
  filteredLength: number;
  loading: boolean;
  page: number;
  totalPages: number;
  language: string;
  binName: (r: MaintenanceRequest) => string;
  binLoc: (r: MaintenanceRequest) => string;
  statusConfig: Record<
    "pending" | "in_progress" | "completed",
    { labelKey: string; color: string; bg: string; dot: string }
  >;
  formatDate: (iso: string) => string;
  formatRelative: (iso: string) => string;
  onView: (r: MaintenanceRequest) => void;
  onPrev: () => void;
  onNext: () => void;
  onPage: (page: number) => void;
  rangeStart: number;
  rangeEnd: number;
}

export const RequestsTable: React.FC<RequestsTableProps> = ({
  pageRequests,
  filteredLength,
  loading,
  page,
  totalPages,
  binName,
  binLoc,
  statusConfig,
  formatDate,
  formatRelative,
  onView,
  onPrev,
  onNext,
  onPage,
  rangeStart,
  rangeEnd,
}) => {
  const { t } = useTranslation();

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin" /> {t("common.loading")}
      </div>
    );
  }

  if (filteredLength === 0) {
    return (
      <div className="py-16 text-center text-slate-600 dark:text-slate-300">
        {t("maintenance.noRequests")}
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[15px]">
          <thead className="bg-slate-50/80 dark:bg-slate-800/50">
            <tr>
              <th className="px-5 py-3 font-semibold text-slate-600 dark:text-slate-400">
                {t("maintenance.table.binLocation")}
              </th>
              <th className="px-5 py-3 font-semibold text-slate-600 dark:text-slate-400">
                {t("maintenance.table.issueType")}
              </th>
              <th className="px-5 py-3 font-semibold text-slate-600 dark:text-slate-400">
                {t("maintenance.table.date")}
              </th>
              <th className="px-5 py-3 font-semibold text-slate-600 dark:text-slate-400">
                {t("maintenance.table.status")}
              </th>
              <th className="px-5 py-3 font-semibold text-slate-600 dark:text-slate-400">
                {t("maintenance.table.lastUpdate")}
              </th>
              <th className="px-5 py-3 font-semibold text-slate-600 dark:text-slate-400">
                {t("maintenance.table.action")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/80">
            {pageRequests.map((r) => {
              const cfg = statusConfig[r.status];
              const IssueIcon = ISSUE_ICONS[r.issueType];
              return (
                <tr
                  key={r.id}
                  className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <td className="px-5 py-4">
                    <p className="m-0 text-[15px] font-semibold text-slate-800 dark:text-slate-100">
                      {binName(r)}
                    </p>
                    <p className="m-0 mt-1 flex items-center gap-1.5 text-[13px] text-slate-500 dark:text-slate-400">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      {binLoc(r)}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-slate-700 dark:text-slate-200">
                    <span className="inline-flex items-center gap-2">
                      {IssueIcon && (
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                          <IssueIcon className="h-4 w-4" />
                        </span>
                      )}
                      {t(`maintenance.issues.${r.issueType}`)}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                    {formatDate(r.createdAt)}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-bold ${cfg.bg} ${cfg.color}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
                      {t(cfg.labelKey)}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                    {formatRelative(r.updatedAt)}
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => onView(r)}
                      aria-label={t("maintenance.detail.title")}
                      title={t("maintenance.detail.title")}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] font-semibold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-emerald-700 dark:hover:bg-emerald-900/20 dark:hover:text-emerald-400"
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
            {filteredLength}
          </span>
        </p>
        <RequestsPagination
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
