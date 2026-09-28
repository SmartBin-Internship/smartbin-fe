import React from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { ExternalLink, Loader2, X } from "lucide-react";
import type { Alert } from "../../../../types/alert";
import {
  detailMessage,
  formatTime,
  isUuid,
  mapBackendType,
  resolveBinLabel,
  typeConfig,
} from "../utils/alertsHelpers";

const rowMotion = {
  whileHover: { x: 2 },
  whileTap: { scale: 0.998 },
  transition: { type: "spring" as const, stiffness: 320, damping: 26 },
};

interface AlertCardProps {
  alert: Alert;
  index: number;
  seen: Set<string>;
  resolvingId: string | null;
  language: string;
  onMarkSeen: (id: string) => void;
  onClear: (alert: Alert) => void;
}

export const AlertCard: React.FC<AlertCardProps> = ({
  alert,
  index,
  seen,
  resolvingId,
  language,
  onMarkSeen,
  onClear,
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const uiType = mapBackendType(alert);
  const cfg = typeConfig[uiType];
  const AlertIcon = cfg.icon;
  const canOpenBin = isUuid(alert.binId);
  const binName = resolveBinLabel(alert);
  const msg = detailMessage(alert.message, binName);
  const isNew = !alert.isResolved && !seen.has(alert.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.02, 0.2) }}
      whileHover={rowMotion.whileHover}
      whileTap={rowMotion.whileTap}
      onClick={() => {
        onMarkSeen(alert.id);
        if (canOpenBin) navigate(`/owner/bins/${alert.binId}`);
      }}
      className={`group flex flex-col gap-3 border-l-4 ${cfg.accentBorder} bg-transparent px-5 py-4 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40 sm:flex-row sm:items-center ${
        canOpenBin ? "cursor-pointer" : ""
      }`}
    >
      {/* Icon + main content */}
      <div className="flex min-w-0 flex-1 items-start gap-3.5">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${cfg.iconBg}`}
        >
          <AlertIcon className="h-4.5 w-4.5" />
        </div>

        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${cfg.badge}`}
            >
              {t(cfg.labelKey)}
            </span>
            <span className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
              {formatTime(alert.triggeredAt, language)}
            </span>
            {isNew && (
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400">
                {t("alerts.new")}
              </span>
            )}
          </div>

          <p className="m-0 text-[15px] leading-snug text-slate-800 dark:text-slate-100">
            <span className="font-bold text-slate-900 dark:text-white">
              {binName}
            </span>
            <span className="font-semibold text-slate-500 dark:text-slate-400">
              {": "}
            </span>
            <span className="font-medium">{msg}</span>
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          disabled={!canOpenBin}
          title={
            canOpenBin
              ? t("alerts.viewBin")
              : t("alerts.binUnavailable", {
                  defaultValue: "Bin details are unavailable for this alert.",
                })
          }
          onClick={(e) => {
            e.stopPropagation();
            onMarkSeen(alert.id);
            if (canOpenBin) navigate(`/owner/bins/${alert.binId}`);
          }}
          className="flex cursor-pointer items-center gap-1.5 rounded-lg border-none bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-emerald-600"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          {t("alerts.viewBin")}
        </button>

        <button
          type="button"
          disabled={resolvingId === alert.id}
          onClick={(e) => {
            e.stopPropagation();
            void onClear(alert);
          }}
          title={t("alerts.clear", { defaultValue: "Clear" })}
          aria-label={t("alerts.clear", { defaultValue: "Clear" })}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-60 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-rose-800 dark:hover:bg-rose-900/30 dark:hover:text-rose-400"
        >
          {resolvingId === alert.id ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <X className="h-4 w-4" />
          )}
        </button>
      </div>
    </motion.div>
  );
};
