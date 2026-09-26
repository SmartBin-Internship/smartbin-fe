import React from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Wrench, X } from "lucide-react";
import type { BinCard } from "../../../../types/bin";
import type { MaintenanceIssueType } from "../../../../types/maintenance";
import { backdropMotion, modalMotion } from "../utils/maintenanceHelpers";
import { BinPickerDropdown } from "./BinPickerDropdown";
import { IssueTypePicker } from "./IssueTypePicker";

interface ReportIssueModalProps {
  bins: BinCard[];
  binsError: string;
  form: {
    binId: string;
    issueType: MaintenanceIssueType;
    description: string;
  };
  setForm: React.Dispatch<
    React.SetStateAction<{
      binId: string;
      issueType: MaintenanceIssueType;
      description: string;
    }>
  >;
  formError: string;
  formSuccess: boolean;
  submitting: boolean;
  submittedSuccessfully: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const ReportIssueModal: React.FC<ReportIssueModalProps> = ({
  bins,
  binsError,
  form,
  setForm,
  formError,
  formSuccess,
  submitting,
  submittedSuccessfully,
  onClose,
  onSubmit,
}) => {
  const { t } = useTranslation();

  return (
    <motion.div
      key="report-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      {...backdropMotion}
      onClick={onClose}
    >
      <motion.div
        key="report-modal"
        role="dialog"
        aria-modal="true"
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#1E293B]"
        {...modalMotion}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5 dark:border-slate-700">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400">
              <Wrench className="h-5 w-5" />
            </div>
            <div>
              <h2 className="m-0 text-base font-bold text-slate-900 dark:text-slate-100">
                {t("maintenance.form.title")}
              </h2>
              <p className="m-0 mt-1 text-xs text-slate-500 dark:text-slate-400">
                {t("maintenance.form.subtitle")}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="cursor-pointer rounded-lg border-none bg-transparent p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5">
          {formSuccess && (
            <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-700 dark:border-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300">
              {t("maintenance.form.success")}
            </div>
          )}
          {formError && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-800 dark:bg-rose-900/20 dark:text-rose-300">
              {formError}
            </div>
          )}

          {bins.length === 0 ? (
            <p className="m-0 text-sm text-slate-500">
              {binsError || t("maintenance.noBins")}
            </p>
          ) : (
            <form
              id="maintenance-report-form"
              onSubmit={onSubmit}
              className="space-y-5"
            >
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t("maintenance.form.bin")}
                </label>
                <BinPickerDropdown
                  bins={bins}
                  value={form.binId}
                  onChange={(binId) => setForm((prev) => ({ ...prev, binId }))}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t("maintenance.form.issueType")}
                </label>
                <IssueTypePicker
                  value={form.issueType}
                  onChange={(issueType) =>
                    setForm((prev) => ({ ...prev, issueType }))
                  }
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {t("maintenance.form.description")}
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  rows={5}
                  placeholder={t("maintenance.form.descriptionPlaceholder")}
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm leading-relaxed outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </form>
          )}
        </div>

        {bins.length > 0 && (
          <div className="flex justify-end gap-2 border-t border-slate-100 px-6 py-4 dark:border-slate-700">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-200 bg-transparent px-5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {t("common.cancel")}
            </button>
            <button
              type="submit"
              form="maintenance-report-form"
              disabled={submitting || submittedSuccessfully || !form.binId}
              className={`cursor-pointer rounded-xl border-none px-5 py-2.5 text-xs font-semibold text-white transition active:scale-[0.98] ${
                submitting || submittedSuccessfully || !form.binId
                  ? "bg-emerald-400 opacity-70"
                  : "bg-emerald-700 hover:bg-emerald-800"
              }`}
            >
              {submitting
                ? t("maintenance.form.submitting")
                : submittedSuccessfully
                  ? t("maintenance.form.success")
                  : t("maintenance.form.submit")}
            </button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};
