import React from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { FileText, MapPin, MessageSquare, UserRound, X } from "lucide-react";
import type { MaintenanceRequest } from "../../../../types/maintenance";
import {
  backdropMotion,
  modalMotion,
  statusIndex,
} from "../utils/maintenanceHelpers";
import { ProgressTimeline } from "./ProgressTimeline";

interface DetailModalProps {
  detail: MaintenanceRequest;
  binName: (r: MaintenanceRequest) => string;
  binLoc: (r: MaintenanceRequest) => string;
  formatDateTime: (iso: string) => string;
  onClose: () => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  detail,
  binName,
  binLoc,
  formatDateTime,
  onClose,
}) => {
  const { t } = useTranslation();
  const activeIdx = statusIndex(detail.status);

  return (
    <motion.div
      key="detail-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      {...backdropMotion}
      onClick={onClose}
    >
      <motion.div
        key="detail-modal"
        role="dialog"
        aria-modal="true"
        className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#1E293B]"
        {...modalMotion}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5 dark:border-slate-700">
          <div>
            <h2 className="m-0 text-base font-bold text-slate-900 dark:text-slate-100">
              {t("maintenance.detail.title")}
            </h2>
            <p className="m-0 mt-1 text-xs text-slate-500">
              {binName(detail)} · {t(`maintenance.issues.${detail.issueType}`)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border-none bg-transparent p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 overflow-y-auto px-6 py-5">
          <div>
            <p className="mb-3 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {t("maintenance.detail.progress", {
                defaultValue: "Progress",
              })}
            </p>
            <ProgressTimeline activeIdx={activeIdx} />
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 sm:grid-cols-2 dark:border-slate-700 dark:bg-slate-800/40">
            <div>
              <p className="m-0 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {t("maintenance.table.binLocation")}
              </p>
              <p className="m-0 mt-1 font-semibold text-slate-800 dark:text-slate-100">
                {binName(detail)}
              </p>
              <p className="m-0 mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3 w-3" />
                {binLoc(detail)}
              </p>
            </div>
            <div>
              <p className="m-0 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {t("maintenance.table.issueType")}
              </p>
              <p className="m-0 mt-1 font-semibold text-slate-800 dark:text-slate-100">
                {t(`maintenance.issues.${detail.issueType}`)}
              </p>
            </div>
            <div>
              <p className="m-0 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {t("maintenance.table.date")}
              </p>
              <p className="m-0 mt-1 text-sm text-slate-700 dark:text-slate-300">
                {formatDateTime(detail.createdAt)}
              </p>
            </div>
            <div>
              <p className="m-0 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {t("maintenance.table.lastUpdate")}
              </p>
              <p className="m-0 mt-1 text-sm text-slate-700 dark:text-slate-300">
                {formatDateTime(detail.updatedAt)}
              </p>
            </div>
          </div>

          <div>
            <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <FileText className="h-3.5 w-3.5" />
              {t("maintenance.table.description")}
            </p>
            <div className="rounded-xl border border-slate-100 bg-white px-4 py-3 text-sm leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300">
              {detail.description?.trim()
                ? detail.description
                : t("maintenance.detail.noDescription", {
                    defaultValue: "No description provided.",
                  })}
            </div>
          </div>

          <div>
            <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <MessageSquare className="h-3.5 w-3.5" />
              {t("maintenance.detail.adminFeedback", {
                defaultValue: "Admin feedback",
              })}
            </p>
            <div className="rounded-xl border border-emerald-100 bg-emerald-50/80 px-4 py-3 dark:border-emerald-900/40 dark:bg-emerald-950/20">
              <div className="flex items-center justify-between gap-2">
                <p className="m-0 text-[10px] font-bold uppercase text-emerald-700/80 dark:text-emerald-400/80">
                  {t("maintenance.detail.resolveNote", {
                    defaultValue: "Resolution note",
                  })}
                </p>
                {(detail as { resolvedBy?: string | null }).resolvedBy ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700/80 dark:text-emerald-400/80">
                    <UserRound className="h-3 w-3" />
                    {(detail as { resolvedBy?: string | null }).resolvedBy}
                  </span>
                ) : null}
              </div>
              <p className="m-0 mt-1 text-sm text-slate-700 dark:text-slate-300">
                {detail.resolutionNotes?.trim()
                  ? detail.resolutionNotes
                  : t("maintenance.detail.noResolveNote", {
                      defaultValue: "No resolution note from admin yet.",
                    })}
              </p>
              {detail.resolvedAt && (
                <p className="m-0 mt-1 text-[11px] text-slate-400">
                  {formatDateTime(detail.resolvedAt)}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 px-6 py-4 dark:border-slate-700">
          <button
            type="button"
            onClick={onClose}
            className="w-full cursor-pointer rounded-xl border-none bg-slate-100 py-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
          >
            {t("maintenance.detail.close")}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
