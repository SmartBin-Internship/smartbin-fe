import React from "react";
import { useTranslation } from "react-i18next";
import { CheckCircle2 } from "lucide-react";
import type { MaintenanceStatus } from "../../../../types/maintenance";
import { statusConfig, TIMELINE } from "../utils/maintenanceHelpers";

interface ProgressTimelineProps {
  activeIdx: number;
}

export const ProgressTimeline: React.FC<ProgressTimelineProps> = ({
  activeIdx,
}) => {
  const { t } = useTranslation();

  return (
    <div className="flex items-center gap-0">
      {TIMELINE.map((step, i) => {
        const done = i <= activeIdx;
        const current = i === activeIdx;
        const cfg = statusConfig[step as MaintenanceStatus];
        return (
          <React.Fragment key={step}>
            <div className="flex min-w-0 flex-1 flex-col items-center gap-2">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
                  done
                    ? `${cfg.bg} ${cfg.color} border-transparent`
                    : "border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-600 dark:bg-slate-800"
                } ${current ? "ring-2 ring-offset-2 ring-emerald-500/40 dark:ring-offset-[#1E293B]" : ""}`}
              >
                {done ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
              </div>
              <span
                className={`text-center text-[10px] font-semibold ${
                  done ? cfg.color : "text-slate-400 dark:text-slate-500"
                }`}
              >
                {t(
                  `maintenance.status.${step === "in_progress" ? "inProgress" : step}`,
                )}
              </span>
            </div>
            {i < TIMELINE.length - 1 && (
              <div
                className={`mb-6 h-0.5 w-6 shrink-0 rounded sm:w-10 ${
                  i < activeIdx
                    ? "bg-emerald-500"
                    : "bg-slate-200 dark:bg-slate-600"
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
