import React from "react";
import { useTranslation } from "react-i18next";
import { Eye, Loader2, MapPin } from "lucide-react";
import type { MaintenanceRequest } from "../../../../types/maintenance";
import { RequestsPagination } from "./RequestsPagination";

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
}) => {
  const { t } = useTranslation();

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-[#1E293B]">
      <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-700">
        <h3 className="m-0 text-sm font-bold text-slate-800 dark:text-slate-100">
          {t("maintenance.recentLogs")}
        </h3>
      </div>
      {loading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin" /> {t("common.loading")}
        </div>
      ) : filteredLength === 0 ? (
        <div className="py-16 text-center text-sm text-slate-500">
          {t("maintenance.noRequests")}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 dark:bg-slate-800/50">
              <tr>
                <th className="px-5 py-3 font-semibold text-slate-500">
                  {t("maintenance.table.binLocation")}
                </th>
                <th className="px-5 py-3 font-semibold text-slate-500">
                  {t("maintenance.table.issueType")}
                </th>
                <th className="px-5 py-3 font-semibold text-slate-500">
                  {t("maintenance.table.date")}
                </th>
                <th className="px-5 py-3 font-semibold text-slate-500">
                  {t("maintenance.table.status")}
                </th>
                <th className="px-5 py-3 font-semibold text-slate-500">
                  {t("maintenance.table.lastUpdate")}
                </th>
                <th className="px-5 py-3 font-semibold text-slate-500">
                  {t("maintenance.table.action")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/80">
              {pageRequests.map((r) => {
                const cfg = statusConfig[r.status];
                return (
                  <tr
                    key={r.id}
                    className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5">
                      <p className="m-0 font-semibold text-slate-800 dark:text-slate-100">
                        {binName(r)}
                      </p>
                      <p className="m-0 mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {binLoc(r)}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                      {t(`maintenance.issues.${r.issueType}`)}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500">
                      {formatDate(r.createdAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${cfg.bg} ${cfg.color}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`}
                        />
                        {t(cfg.labelKey)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-500">
                      {formatRelative(r.updatedAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => onView(r)}
                        aria-label={t("maintenance.detail.title")}
                        title={t("maintenance.detail.title")}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-emerald-700 dark:hover:bg-emerald-900/20 dark:hover:text-emerald-400"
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
      )}

      {filteredLength > 0 && (
        <RequestsPagination
          page={page}
          totalPages={totalPages}
          onPrev={onPrev}
          onNext={onNext}
          onPage={onPage}
        />
      )}
    </div>
  );
};
