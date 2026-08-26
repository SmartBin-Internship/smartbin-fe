import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Eye,
  X,
  Loader2,
  Wrench,
  AlertCircle,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { maintenanceService } from "../../../services/maintenance.service";
import { binService } from "../../../services/bin.service";
import type { BinCard } from "../../../types/bin";
import type {
  MaintenanceIssueType,
  MaintenanceRequest,
  MaintenanceStatus,
} from "../../../types/maintenance";

const statusConfig: Record<
  MaintenanceStatus,
  { labelKey: string; color: string; bg: string }
> = {
  pending: {
    labelKey: "maintenance.status.pending",
    color: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-50/50 dark:bg-rose-900/20",
  },
  in_progress: {
    labelKey: "maintenance.status.inProgress",
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50/50 dark:bg-amber-900/20",
  },
  completed: {
    labelKey: "maintenance.status.completed",
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-50/50 dark:bg-emerald-900/20",
  },
};

const ISSUE_TYPES: MaintenanceIssueType[] = [
  "battery",
  "sensor",
  "hardware",
  "other",
];

const cardHover = {
  whileHover: { y: -4, scale: 1.02 },
  whileTap: { scale: 0.98 },
  transition: { type: "spring" as const, stiffness: 320, damping: 22 },
};

export const MaintenancePage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [searchParams] = useSearchParams();

  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [bins, setBins] = useState<BinCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [binsError, setBinsError] = useState("");
  const [filter, setFilter] = useState<"all" | MaintenanceStatus>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccessfully, setSubmittedSuccessfully] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState(false);
  const [form, setForm] = useState({
    binId: "",
    issueType: "battery" as MaintenanceIssueType,
    description: "",
  });
  const [detail, setDetail] = useState<MaintenanceRequest | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    setBinsError("");

    try {
      setRequests(await maintenanceService.getAll());
    } catch (err: unknown) {
      setRequests([]);
      setError(err instanceof Error ? err.message : t("maintenance.loadError"));
    }

    try {
      setBins(await binService.getCards());
    } catch (err: unknown) {
      setBins([]);
      setBinsError(
        err instanceof Error
          ? err.message
          : t("maintenance.binsLoadError", {
              defaultValue:
                "Failed to load bins. Report Issue is unavailable until bins load.",
            }),
      );
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const binIdParam = searchParams.get("binId");
    if (
      binIdParam &&
      bins.length > 0 &&
      bins.some((b) => b.id === binIdParam)
    ) {
      setForm({ binId: binIdParam, issueType: "battery", description: "" });
      setFormError("");
      setFormSuccess(false);
      setModalOpen(true);
    }
  }, [bins, searchParams]);

  const filtered =
    filter === "all" ? requests : requests.filter((r) => r.status === filter);

  const counts = {
    pending: requests.filter((r) => r.status === "pending").length,
    in_progress: requests.filter((r) => r.status === "in_progress").length,
    completed: requests.filter((r) => r.status === "completed").length,
    total: requests.length,
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString(i18n.language, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return iso;
    }
  };

  const formatRelative = (iso: string) => {
    const date = new Date(iso);
    const diffMs = Date.now() - date.getTime();
    const mins = Math.floor(diffMs / 60000);
    const hours = Math.floor(diffMs / 3600000);
    const days = Math.floor(diffMs / 86400000);
    if (mins < 1) return t("common.justNow") || "Just now";
    if (mins < 60) return `${mins}m`;
    if (hours < 24) return `${hours}h`;
    if (days < 30) return `${days}d`;
    return formatDate(iso);
  };

  const openModal = () => {
    setForm({
      binId: bins[0]?.id || "",
      issueType: "battery",
      description: "",
    });
    setFormError("");
    setFormSuccess(false);
    setSubmittedSuccessfully(false);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess(false);
    if (!form.binId) {
      setFormError(t("maintenance.form.binRequired"));
      return;
    }
    try {
      setSubmitting(true);
      await maintenanceService.create({
        binId: form.binId,
        issueType: form.issueType,
        description: form.description.trim() || undefined,
      });
      setFormSuccess(true);
      setSubmittedSuccessfully(true);
      setTimeout(async () => {
        setModalOpen(false);
        setSubmittedSuccessfully(false);
        await load();
      }, 800);
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : t("maintenance.form.submitError"),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const binName = (r: MaintenanceRequest) =>
    r.bin?.name || `${r.binId.slice(0, 8)}…`;
  const binLoc = (r: MaintenanceRequest) => r.bin?.locationName || "—";

  const bannerError = error || binsError;

  return (
    <motion.div
      className="space-y-6 text-left"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="m-0 text-lg font-bold text-slate-900 dark:text-slate-100 sm:text-xl">
            {t("maintenance.title")}
          </h1>
          <p className="m-0 mt-1 text-xs text-slate-500 dark:text-slate-400">
            {t("maintenance.subtitle")}
          </p>
        </div>
        <button
          onClick={openModal}
          disabled={(bins.length === 0 && !loading) || !!binsError}
          className="flex cursor-pointer items-center gap-1.5 self-start rounded-xl border-none bg-emerald-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" /> {t("maintenance.reportIssue")}
        </button>
      </div>

      {bannerError && (
        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-900/20 dark:text-rose-300">
          <span>{bannerError}</span>
          <button
            onClick={() => void load()}
            className="cursor-pointer border-none bg-transparent text-xs font-semibold underline"
          >
            {t("common.retry")}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: t("maintenance.openTickets"),
            value: counts.pending,
            icon: AlertCircle,
            text: "text-rose-600 dark:text-rose-400",
            bg: "bg-rose-100 dark:bg-rose-900/30",
          },
          {
            label: t("maintenance.activeRepairs"),
            value: counts.in_progress,
            icon: Wrench,
            text: "text-amber-600 dark:text-amber-400",
            bg: "bg-amber-100 dark:bg-amber-900/30",
          },
          {
            label: t("maintenance.resolved24h"),
            value: counts.completed,
            icon: CheckCircle2,
            text: "text-emerald-600 dark:text-emerald-400",
            bg: "bg-emerald-100 dark:bg-emerald-900/30",
          },
          {
            label: t("maintenance.avgResponse"),
            value: counts.total,
            icon: Clock,
            text: "text-blue-600 dark:text-blue-400",
            bg: "bg-blue-100 dark:bg-blue-900/30",
          },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              {...cardHover}
              transition={{ ...cardHover.transition, delay: i * 0.05 }}
              className="flex cursor-default items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-[#1E293B]"
            >
              <div>
                <p
                  className={`text-xs font-semibold uppercase tracking-wider ${s.text}`}
                >
                  {s.label}
                </p>
                <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {loading ? "—" : s.value}
                </p>
              </div>
              <div className={`rounded-lg p-2 ${s.bg}`}>
                <Icon className={`h-5 w-5 ${s.text}`} />
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", "pending", "in_progress", "completed"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`cursor-pointer rounded-full border-none px-3.5 py-1.5 text-xs font-semibold transition active:scale-[0.97] ${
              filter === s
                ? "bg-emerald-700 text-white"
                : "bg-white text-slate-600 hover:bg-slate-50 dark:bg-[#1E293B] dark:text-slate-300"
            }`}
          >
            {s === "all"
              ? t("common.all")
              : t(
                  `maintenance.status.${s === "in_progress" ? "inProgress" : s}`,
                )}
            {s !== "all" && (
              <span className="ml-1 opacity-70">
                (
                {s === "pending"
                  ? counts.pending
                  : s === "in_progress"
                    ? counts.in_progress
                    : counts.completed}
                )
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-[#1E293B]">
        <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-700">
          <h3 className="m-0 text-sm font-bold text-slate-800 dark:text-slate-100">
            {t("maintenance.recentLogs")}
          </h3>
        </div>
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin" /> {t("common.loading")}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-sm text-slate-500">
            {t("maintenance.noRequests")}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3 font-semibold text-slate-500">
                    {t("maintenance.table.binLocation")}
                  </th>
                  <th className="px-4 py-3 font-semibold text-slate-500">
                    {t("maintenance.table.issueType")}
                  </th>
                  <th className="px-4 py-3 font-semibold text-slate-500">
                    {t("maintenance.table.date")}
                  </th>
                  <th className="px-4 py-3 font-semibold text-slate-500">
                    {t("maintenance.table.status")}
                  </th>
                  <th className="px-4 py-3 font-semibold text-slate-500">
                    {t("maintenance.table.lastUpdate")}
                  </th>
                  <th className="px-4 py-3 font-semibold text-slate-500">
                    {t("maintenance.table.action")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {filtered.map((r) => {
                  const cfg = statusConfig[r.status];
                  return (
                    <tr
                      key={r.id}
                      className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3">
                        <p className="m-0 font-semibold text-slate-800 dark:text-slate-100">
                          {binName(r)}
                        </p>
                        <p className="m-0 text-[11px] text-slate-400">
                          {binLoc(r)}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {t(`maintenance.issues.${r.issueType}`)}
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {formatDate(r.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${cfg.bg} ${cfg.color}`}
                        >
                          {t(cfg.labelKey)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {formatRelative(r.updatedAt)}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setDetail(r)}
                          aria-label={t("maintenance.detail.title")}
                          className="cursor-pointer rounded-lg border-none bg-transparent p-1.5 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-700"
                        >
                          <Eye className="h-4 w-4" aria-hidden />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-[#1E293B]"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <h2 className="m-0 text-base font-bold text-slate-900 dark:text-slate-100">
                    {t("maintenance.form.title")}
                  </h2>
                  <p className="m-0 mt-0.5 text-xs text-slate-500">
                    {t("maintenance.form.subtitle")}
                  </p>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  className="cursor-pointer border-none bg-transparent text-slate-400 transition hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {formSuccess && (
                <div className="mb-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700 dark:border-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300">
                  {t("maintenance.form.success")}
                </div>
              )}
              {formError && (
                <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-800 dark:bg-rose-900/20 dark:text-rose-300">
                  {formError}
                </div>
              )}
              {bins.length === 0 ? (
                <p className="m-0 text-sm text-slate-500">
                  {binsError || t("maintenance.noBins")}
                </p>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">
                      {t("maintenance.form.bin")}
                    </label>
                    <select
                      value={form.binId}
                      onChange={(e) =>
                        setForm({ ...form, binId: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                    >
                      <option value="">
                        {t("maintenance.form.selectBin")}
                      </option>
                      {bins.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} — {b.location}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">
                      {t("maintenance.form.issueType")}
                    </label>
                    <select
                      value={form.issueType}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          issueType: e.target.value as MaintenanceIssueType,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                    >
                      {ISSUE_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {t(`maintenance.issues.${type}`)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">
                      {t("maintenance.form.description")}
                    </label>
                    <textarea
                      value={form.description}
                      onChange={(e) =>
                        setForm({ ...form, description: e.target.value })
                      }
                      rows={3}
                      placeholder={t("maintenance.form.descriptionPlaceholder")}
                      className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setModalOpen(false)}
                      className="cursor-pointer rounded-xl border border-slate-200 bg-transparent px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300"
                    >
                      {t("common.cancel")}
                    </button>
                    <button
                      type="submit"
                      disabled={submitting || submittedSuccessfully}
                      className={`cursor-pointer rounded-xl border-none px-4 py-2 text-xs font-semibold text-white transition active:scale-[0.98] ${
                        submitting || submittedSuccessfully
                          ? "bg-emerald-400 opacity-60"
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
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {detail && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDetail(null)}
          >
            <motion.div
              className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-[#1E293B]"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="m-0 text-base font-bold text-slate-900 dark:text-slate-100">
                  {t("maintenance.detail.title")}
                </h2>
                <button
                  onClick={() => setDetail(null)}
                  className="cursor-pointer border-none bg-transparent text-slate-400 transition hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="m-0 text-[10px] font-semibold uppercase text-slate-400">
                    {t("maintenance.table.binLocation")}
                  </p>
                  <p className="m-0 font-semibold text-slate-800 dark:text-slate-100">
                    {binName(detail)}
                  </p>
                  <p className="m-0 text-xs text-slate-500">{binLoc(detail)}</p>
                </div>
                <div>
                  <p className="m-0 text-[10px] font-semibold uppercase text-slate-400">
                    {t("maintenance.table.issueType")}
                  </p>
                  <p className="m-0 text-slate-800 dark:text-slate-100">
                    {t(`maintenance.issues.${detail.issueType}`)}
                  </p>
                </div>
                <div>
                  <p className="m-0 text-[10px] font-semibold uppercase text-slate-400">
                    {t("maintenance.table.status")}
                  </p>
                  <span
                    className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${statusConfig[detail.status].bg} ${statusConfig[detail.status].color}`}
                  >
                    {t(statusConfig[detail.status].labelKey)}
                  </span>
                </div>
                {detail.description && (
                  <div>
                    <p className="m-0 text-[10px] font-semibold uppercase text-slate-400">
                      {t("maintenance.table.description")}
                    </p>
                    <p className="m-0 text-slate-700 dark:text-slate-300">
                      {detail.description}
                    </p>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="m-0 text-[10px] font-semibold uppercase text-slate-400">
                      {t("maintenance.table.date")}
                    </p>
                    <p className="m-0 text-slate-700 dark:text-slate-300">
                      {formatDate(detail.createdAt)}
                    </p>
                  </div>
                  <div>
                    <p className="m-0 text-[10px] font-semibold uppercase text-slate-400">
                      {t("maintenance.table.lastUpdate")}
                    </p>
                    <p className="m-0 text-slate-700 dark:text-slate-300">
                      {formatRelative(detail.updatedAt)}
                    </p>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setDetail(null)}
                className="mt-5 w-full cursor-pointer rounded-xl border-none bg-slate-100 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200"
              >
                {t("maintenance.detail.close")}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
