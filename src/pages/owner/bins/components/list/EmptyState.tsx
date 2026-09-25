import React from "react";
import { useTranslation } from "react-i18next";
import type { BinStatusType } from "../../../../../types/bin";

interface EmptyStateProps {
  filter: "all" | BinStatusType;
  textQuery: boolean;
  rawQuery: string | null;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  filter,
  textQuery,
  rawQuery,
}) => {
  const { t } = useTranslation();

  const filterLabel = (key: "all" | BinStatusType) =>
    key === "all" ? t("common.all") : t(`common.${key}`);

  return (
    <div className="rounded-2xl border border-dashed border-slate-200 py-16 text-center text-sm text-slate-500 dark:border-slate-700">
      {t("bins.noBinsFound")}
      {filter !== "all"
        ? t("bins.withStatus", { status: filterLabel(filter) })
        : ""}
      {textQuery ? t("bins.matching", { query: rawQuery }) : ""}.
    </div>
  );
};
