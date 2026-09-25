import React from "react";
import { useTranslation } from "react-i18next";
import type { MaintenanceIssueType } from "../../../../types/maintenance";
import { ISSUE_TYPES } from "../utils/maintenanceHelpers";

interface IssueTypePickerProps {
  value: MaintenanceIssueType;
  onChange: (value: MaintenanceIssueType) => void;
}

export const IssueTypePicker: React.FC<IssueTypePickerProps> = ({
  value,
  onChange,
}) => {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-2 gap-2">
      {ISSUE_TYPES.map(({ value: issueValue, icon: Icon }) => {
        const active = value === issueValue;
        return (
          <button
            key={issueValue}
            type="button"
            onClick={() => onChange(issueValue)}
            className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-3 text-left text-xs font-semibold transition ${
              active
                ? "border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-900/30 dark:text-emerald-300"
                : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {t(`maintenance.issues.${issueValue}`)}
          </button>
        );
      })}
    </div>
  );
};
