import React from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import type { CollectionLog } from "../../../../types/collection-log";
import { formatDate } from "../utils/collectorsHelpers";
import logoImg from "../../../../assets/saat.jpg";

function DetailRow({
  label,
  value,
  strong,
}: {
  label: string;
  value: React.ReactNode;
  strong?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-dashed border-slate-200 py-2.5 last:border-b-0 dark:border-slate-600">
      <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </span>
      <span
        className={`text-right text-sm ${
          strong
            ? "font-bold text-slate-900 dark:text-slate-100"
            : "font-medium text-slate-700 dark:text-slate-200"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function DetailSection({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-4 last:mb-0">
      <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <div>{children}</div>
    </div>
  );
}

interface CollectionDetailModalProps {
  log: CollectionLog;
  language: string;
  onClose: () => void;
}

export const CollectionDetailModal: React.FC<CollectionDetailModalProps> = ({
  log,
  language,
  onClose,
}) => {
  const { t } = useTranslation();

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="collection-detail-title"
        className="flex w-full max-w-sm flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#0F172A]"
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ type: "spring", stiffness: 340, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 border-b border-emerald-600/30 bg-emerald-700 px-5 py-4 text-white dark:bg-emerald-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <img
                src={logoImg}
                alt="SAAT"
                className="h-7 w-7 shrink-0 rounded-full object-cover ring-1 ring-white/40"
              />
              <p
                id="collection-detail-title"
                className="m-0 text-sm font-bold tracking-wide"
              >
                {t("collectors.detailTitle", {
                  defaultValue: "Collection details",
                })}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-none bg-white/15 text-white transition hover:bg-white/25"
              aria-label={t("common.close", { defaultValue: "Close" })}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="max-h-[70vh] flex-1 overflow-y-auto px-5 py-4">
          <DetailSection
            label={t("collectors.section.bin", { defaultValue: "Bin" })}
          >
            <DetailRow
              label={t("collectors.table.binName", {
                defaultValue: "Name",
              })}
              value={log.bin?.name || log.binId}
              strong
            />
            <DetailRow
              label={t("collectors.table.binLocation", {
                defaultValue: "Location",
              })}
              value={log.bin?.locationName || "—"}
            />
            {log.bin?.district && (
              <DetailRow
                label={t("common.district", {
                  defaultValue: "District",
                })}
                value={log.bin.district}
              />
            )}
          </DetailSection>

          <DetailSection
            label={t("collectors.section.collector", {
              defaultValue: "Collector",
            })}
          >
            <DetailRow
              label={t("collectors.row.name", { defaultValue: "Name" })}
              value={log.collector?.name || "—"}
              strong
            />
            <DetailRow
              label={t("collectors.table.phone", {
                defaultValue: "Phone",
              })}
              value={log.collector?.phone || "—"}
            />
          </DetailSection>

          <DetailSection
            label={t("collectors.section.collection", {
              defaultValue: "Collection",
            })}
          >
            <DetailRow
              label={t("collectors.row.fillBefore", {
                defaultValue: "Fill before",
              })}
              value={`${Number(log.fillLevelBefore)}%`}
            />
            <DetailRow
              label={t("collectors.row.collectedAt", {
                defaultValue: "Collected at",
              })}
              value={formatDate(log.collectedAt, language)}
            />
          </DetailSection>

          {log.notes?.trim() && (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-600 dark:bg-slate-700/60">
              <p className="m-0 text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-300">
                {t("collectors.table.notes", { defaultValue: "Notes" })}
              </p>
              <p className="m-0 mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-white">
                {log.notes}
              </p>
            </div>
          )}
        </div>

        <div className="shrink-0 border-t border-slate-100 px-5 py-3 dark:border-slate-700">
          <button
            type="button"
            onClick={onClose}
            className="w-full cursor-pointer rounded-xl border-none bg-emerald-700 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-600"
          >
            {t("common.close", { defaultValue: "Close" })}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
