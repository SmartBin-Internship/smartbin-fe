import React from "react";
import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface AlertsPaginationProps {
  page: number;
  totalPages: number;
  onPrev: () => void;
  onNext: () => void;
  onPage: (page: number) => void;
}

export const AlertsPagination: React.FC<AlertsPaginationProps> = ({
  page,
  totalPages,
  onPrev,
  onNext,
  onPage,
}) => {
  const { t } = useTranslation();

  return (
    <div className="flex items-center justify-end gap-2 pt-1">
      <button
        type="button"
        onClick={onPrev}
        disabled={page <= 1}
        aria-label={t("common.previous", { defaultValue: "Previous" })}
        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onPage(n)}
          className={`flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-lg border-none px-2 text-xs font-semibold transition ${
            n === page
              ? "bg-emerald-700 text-white shadow-sm dark:bg-emerald-600"
              : "bg-white text-slate-600 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          }`}
        >
          {n}
        </button>
      ))}

      <button
        type="button"
        onClick={onNext}
        disabled={page >= totalPages}
        aria-label={t("common.next", { defaultValue: "Next" })}
        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
};
