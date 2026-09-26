import React from "react";
import { useTranslation } from "react-i18next";
import { LayoutGrid, List } from "lucide-react";

interface ViewToggleProps {
  view: "grid" | "table";
  onChange: (view: "grid" | "table") => void;
}

export const ViewToggle: React.FC<ViewToggleProps> = ({ view, onChange }) => {
  const { t } = useTranslation();

  return (
    <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-[#1E293B]">
      <button
        type="button"
        onClick={() => onChange("grid")}
        className={`flex cursor-pointer items-center gap-1.5 rounded-lg border-none px-3 py-1.5 text-xs font-semibold transition ${
          view === "grid"
            ? "bg-emerald-700 text-white"
            : "bg-transparent text-slate-600 dark:text-slate-300"
        }`}
      >
        <LayoutGrid className="h-3.5 w-3.5" /> {t("bins.grid")}
      </button>
      <button
        type="button"
        onClick={() => onChange("table")}
        className={`flex cursor-pointer items-center gap-1.5 rounded-lg border-none px-3 py-1.5 text-xs font-semibold transition ${
          view === "table"
            ? "bg-emerald-700 text-white"
            : "bg-transparent text-slate-600 dark:text-slate-300"
        }`}
      >
        <List className="h-3.5 w-3.5" /> {t("bins.table")}
      </button>
    </div>
  );
};
