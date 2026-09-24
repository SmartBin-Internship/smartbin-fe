import React, { useCallback, useEffect, useRef, useState } from "react";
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
  MapPin,
  MessageSquare,
  FileText,
  Battery,
  Cpu,
  Settings2,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Search,
  UserRound,
  Gauge,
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
  { labelKey: string; color: string; bg: string; dot: string }
> = {
  pending: {
    labelKey: "maintenance.status.pending",
    color: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-50 dark:bg-rose-900/25",
    dot: "bg-rose-500",
  },
  in_progress: {
    labelKey: "maintenance.status.inProgress",
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-900/25",
    dot: "bg-amber-500",
  },
  completed: {
    labelKey: "maintenance.status.completed",
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-50 dark:bg-emerald-900/25",
    dot: "bg-emerald-500",
  },
};

const ISSUE_TYPES: {
  value: MaintenanceIssueType;
  icon: React.ElementType;
}[] = [
  { value: "battery", icon: Battery },
  { value: "sensor", icon: Cpu },
  { value: "hardware", icon: Settings2 },
  { value: "other", icon: HelpCircle },
];

const cardHover = {
  whileHover: { y: -4, scale: 1.02 },
  whileTap: { scale: 0.98 },
  transition: { type: "spring" as const, stiffness: 320, damping: 22 },
};

const TIMELINE: MaintenanceStatus[] = ["pending", "in_progress", "completed"];
const PAGE_SIZE = 7;

function statusIndex(s: MaintenanceStatus) {
  return TIMELINE.indexOf(s);
}

const backdropMotion = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.22, ease: "easeOut" as const },
};

const modalMotion = {
  initial: { opacity: 0, y: 16, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0 },
  transition: {
    duration: 0.24,
    ease: "easeOut" as const,
  },
};

/** Small colored badge for a bin's status (available / warning / full / offline). */
function binStatusBadge(status: string): { label: string; className: string } {
  switch (status) {
    case "available":
      return {
        label: "Available",
        className:
          "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
      };
    case "warning":
      return {
        label: "Warning",
        className:
          "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
      };
    case "full":
      return {
        label: "Full",
        className:
          "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300",
      };
    case "offline":
      return {
        label: "Offline",
        className:
          "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300",
      };
    default:
      return {
        label: status,
        className:
          "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
      };
  }
}

export const MaintenancePage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const autoOpenedForBin = useRef<string | null>(null);

  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [bins, setBins] = useState<BinCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [binsError, setBinsError] = useState("");
  const [filter, setFilter] = useState<"all" | MaintenanceStatus>("all");
  const [page, setPage] = useState(1);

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

  // Custom dropdown state for the Bin picker
  const [binDropdownOpen, setBinDropdownOpen] = useState(false);
  const [binSearch, setBinSearch] = useState("");
  const [binActiveIndex, setBinActiveIndex] = useState(-1);
  const binDropdownRef = useRef<HTMLDivElement>(null);
  const binSearchRef = useRef<HTMLInputElement>(null);

  const [detail, setDetail] = useState<MaintenanceRequest | null>(null);

  const clearBinIdParam = useCallback(() => {
    if (!searchParams.has("binId")) return;
    const next = new URLSearchParams(searchParams);
    next.delete("binId");
    setSearchParams(next, { replace: true });
    autoOpenedForBin.current = null;
  }, [searchParams, setSearchParams]);

  const closeModal = useCallback(() => {
    if (submitting) return;
    setModalOpen(false);
    clearBinIdParam();
    setBinDropdownOpen(false);
    setBinSearch("");
    setBinActiveIndex(-1);
  }, [submitting, clearBinIdParam]);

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

  // Auto-open once when arriving with ?binId=
  useEffect(() => {
    const binIdParam = searchParams.get("binId");
    if (
      !binIdParam ||
      bins.length === 0 ||
      !bins.some((b) => b.id === binIdParam)
    ) {
      return;
    }

    if (autoOpenedForBin.current === binIdParam) {
      return;
    }
    autoOpenedForBin.current = binIdParam;

    setForm({
      binId: binIdParam,
      issueType: "battery",
      description: "",
    });
    setFormError("");
    setFormSuccess(false);
    setSubmittedSuccessfully(false);

    const timer = window.setTimeout(() => {
      setModalOpen(true);
    }, 220);

    return () => window.clearTimeout(timer);
  }, [bins, searchParams]);

  // Close the Bin dropdown when clicking outside
  useEffect(() => {
    if (!binDropdownOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (
        binDropdownRef.current &&
        !binDropdownRef.current.contains(e.target as Node)
      ) {
        setBinDropdownOpen(false);
        setBinSearch("");
        setBinActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [binDropdownOpen]);

  // Focus the search input when the dropdown opens
  useEffect(() => {
    if (binDropdownOpen) {
      const id = window.setTimeout(() => binSearchRef.current?.focus(), 0);
      return () => window.clearTimeout(id);
    }
  }, [binDropdownOpen]);

  const filtered =
    filter === "all" ? requests : requests.filter((r) => r.status === filter);

  useEffect(() => {
    setPage(1);
  }, [filter, requests.length]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRequests = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );
  const goPrev = () => setPage((current) => Math.max(1, current - 1));
  const goNext = () => setPage((current) => Math.min(totalPages, current + 1));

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

  const formatDateTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleString(i18n.language, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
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
    setBinSearch("");
    setBinActiveIndex(-1);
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
        clearBinIdParam(); // stop modal from reopening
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
  const activeIdx = detail ? statusIndex(detail.status) : -1;

  // Derived values for the custom Bin dropdown
  const selectedBin = bins.find((b) => b.id === form.binId) || null;
  const normalizedBinSearch = binSearch.trim().toLowerCase();
  const filteredBins =
    normalizedBinSearch.length === 0
      ? bins
      : bins.filter((b) =>
          [b.name, b.location, b.district || ""].some((v) =>
            v.toLowerCase().includes(normalizedBinSearch),
          ),
        );

  const pickBin = (bin: BinCard) => {
    setForm((prev) => ({ ...prev, binId: bin.id }));
    setBinDropdownOpen(false);
    setBinSearch("");
    setBinActiveIndex(-1);
  };

  const onBinDropdownKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filteredBins.length === 0) return;
      setBinActiveIndex((i) => (i < 0 ? 0 : (i + 1) % filteredBins.length));
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filteredBins.length === 0) return;
      setBinActiveIndex((i) => (i <= 0 ? filteredBins.length - 1 : i - 1));
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (binActiveIndex >= 0 && binActiveIndex < filteredBins.length) {
        pickBin(filteredBins[binActiveIndex]);
      } else if (filteredBins.length === 1) {
        pickBin(filteredBins[0]);
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      setBinDropdownOpen(false);
      setBinSearch("");
      setBinActiveIndex(-1);
    }
  };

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
          type="button"
          onClick={openModal}
          disabled={(bins.length === 0 && !loading) || !!binsError}
          className="flex cursor-pointer items-center gap-1.5 self-start rounded-xl border-none bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" /> {t("maintenance.reportIssue")}
        </button>
      </div>

      {bannerError && (
        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-900/20 dark:text-rose-300">
          <span>{bannerError}</span>
          <button
            type="button"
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
            accent: "bg-rose-500",
            surface: "from-rose-50/80 dark:from-rose-950/35",
            ring: "hover:border-rose-300 dark:hover:border-rose-700",
          },
          {
            label: t("maintenance.activeRepairs"),
            value: counts.in_progress,
            icon: Wrench,
            text: "text-amber-600 dark:text-amber-400",
            bg: "bg-amber-100 dark:bg-amber-900/30",
            accent: "bg-amber-500",
            surface: "from-amber-50/80 dark:from-amber-950/35",
            ring: "hover:border-amber-300 dark:hover:border-amber-700",
          },
          {
            label: t("maintenance.resolved24h"),
            value: counts.completed,
            icon: CheckCircle2,
            text: "text-emerald-600 dark:text-emerald-400",
            bg: "bg-emerald-100 dark:bg-emerald-900/30",
            accent: "bg-emerald-500",
            surface: "from-emerald-50/80 dark:from-emerald-950/35",
            ring: "hover:border-emerald-300 dark:hover:border-emerald-700",
          },
          {
            label: t("maintenance.avgResponse"),
            value: counts.total,
            icon: Clock,
            text: "text-blue-600 dark:text-blue-400",
            bg: "bg-blue-100 dark:bg-blue-900/30",
            accent: "bg-blue-500",
            surface: "from-blue-50/80 dark:from-blue-950/35",
            ring: "hover:border-blue-300 dark:hover:border-blue-700",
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
              className={`relative min-h-[116px] cursor-default overflow-hidden rounded-2xl border border-slate-200/90 bg-gradient-to-br ${s.surface} via-white to-white p-3.5 shadow-sm transition-all duration-300 ease-out hover:shadow-lg ${s.ring} dark:border-slate-700 dark:via-[#1E293B] dark:to-[#1E293B]`}
            >
              <div className={`absolute inset-x-0 top-0 h-1 ${s.accent}`} />
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p
                    className={`m-0 truncate text-xs font-bold uppercase tracking-[0.14em] ${s.text}`}
                  >
                    {s.label}
                  </p>
                  <p className="m-0 mt-1.5 text-4xl font-extrabold leading-none tabular-nums tracking-tight text-slate-900 dark:text-slate-50">
                    {loading ? "—" : s.value}
                  </p>
                </div>
                <div className={`shrink-0 rounded-lg p-2 shadow-sm ${s.bg}`}>
                  <Icon className={`h-3.5 w-3.5 ${s.text}`} />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", "pending", "in_progress", "completed"] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`cursor-pointer rounded-full border-none px-3.5 py-1.5 text-xs font-semibold transition active:scale-[0.97] ${
              filter === s
                ? "bg-emerald-700 text-white shadow-sm"
                : "bg-white text-slate-600 hover:bg-slate-50 dark:bg-[#1E293B] dark:text-slate-300 dark:hover:bg-slate-800"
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

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-[#1E293B]">
        <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-700">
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
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 dark:bg-slate-800/50">
                <tr>
                  <th className="px-5 py-3 font-semibold text-slate-500">
                    {t("maintenance.table.binLocation")}
                  </th>
                  <th className="px-5 py-3 font-semibold text-slate-500">
                    {t("maintenance.table.issueType")}
                  </th>
                  <th className="px-5 py-3 font-semibold text-slate-500">
                    {t("maintenance.table.date")}
                  </th>
                  <th className="px-5 py-3 font-semibold text-slate-500">
                    {t("maintenance.table.status")}
                  </th>
                  <th className="px-5 py-3 font-semibold text-slate-500">
                    {t("maintenance.table.lastUpdate")}
                  </th>
                  <th className="px-5 py-3 font-semibold text-slate-500">
                    {t("maintenance.table.action")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/80">
                {pageRequests.map((r) => {
                  const cfg = statusConfig[r.status];
                  return (
                    <tr
                      key={r.id}
                      className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-3.5">
                        <p className="m-0 font-semibold text-slate-800 dark:text-slate-100">
                          {binName(r)}
                        </p>
                        <p className="m-0 mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                          <MapPin className="h-3 w-3 shrink-0" />
                          {binLoc(r)}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                        {t(`maintenance.issues.${r.issueType}`)}
                      </td>
                      <td className="px-5 py-3.5 text-slate-500">
                        {formatDate(r.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${cfg.bg} ${cfg.color}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`}
                          />
                          {t(cfg.labelKey)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-500">
                        {formatRelative(r.updatedAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => setDetail(r)}
                          aria-label={t("maintenance.detail.title")}
                          title={t("maintenance.detail.title")}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-emerald-700 dark:hover:bg-emerald-900/20 dark:hover:text-emerald-400"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden />
                          {t("common.view", { defaultValue: "View" })}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="flex items-center justify-end gap-2 border-t border-slate-100 p-3 dark:border-slate-700">
            <button
              type="button"
              onClick={goPrev}
              disabled={safePage <= 1}
              aria-label={t("common.previous", { defaultValue: "Previous" })}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1).map(
              (number) => (
                <button
                  key={number}
                  type="button"
                  onClick={() => setPage(number)}
                  className={`flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-lg border-none px-2 text-xs font-semibold transition ${
                    number === safePage
                      ? "bg-emerald-700 text-white shadow-sm"
                      : "bg-white text-slate-600 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  }`}
                >
                  {number}
                </button>
              ),
            )}

            <button
              type="button"
              onClick={goNext}
              disabled={safePage >= totalPages}
              aria-label={t("common.next", { defaultValue: "Next" })}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Report Issue modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            key="report-backdrop"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
            {...backdropMotion}
            onClick={closeModal}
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
                  onClick={closeModal}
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
                    onSubmit={handleSubmit}
                    className="space-y-5"
                  >
                    {/* Custom Bin dropdown */}
                    <div ref={binDropdownRef} className="relative">
                      <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t("maintenance.form.bin")}
                      </label>

                      <button
                        type="button"
                        onClick={() => setBinDropdownOpen((v) => !v)}
                        aria-haspopup="listbox"
                        aria-expanded={binDropdownOpen}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-left text-sm outline-none transition hover:border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                      >
                        <span className="flex min-w-0 flex-1 flex-col">
                          {selectedBin ? (
                            <>
                              <span className="truncate font-semibold text-slate-800 dark:text-slate-100">
                                {selectedBin.name}
                              </span>
                              <span className="truncate text-xs text-slate-500 dark:text-slate-400">
                                {selectedBin.location}
                              </span>
                            </>
                          ) : (
                            <span className="text-slate-400">
                              {t("maintenance.form.selectBin")}
                            </span>
                          )}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                            binDropdownOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {binDropdownOpen && (
                        <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-600 dark:bg-[#1E293B]">
                          <div className="border-b border-slate-100 p-2 dark:border-slate-700">
                            <div className="relative">
                              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                              <input
                                ref={binSearchRef}
                                type="text"
                                value={binSearch}
                                onChange={(e) => {
                                  setBinSearch(e.target.value);
                                  setBinActiveIndex(-1);
                                }}
                                onKeyDown={onBinDropdownKeyDown}
                                placeholder={t("common.search", {
                                  defaultValue: "Search…",
                                })}
                                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs text-slate-700 outline-none transition focus:border-emerald-500 focus:bg-white dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                              />
                            </div>
                          </div>
                          <div className="max-h-56 overflow-y-auto p-1.5">
                            {filteredBins.length === 0 ? (
                              <p className="m-0 px-3 py-4 text-center text-xs text-slate-500">
                                {t("common.noResults", {
                                  defaultValue: "No results",
                                  query: binSearch,
                                })}
                              </p>
                            ) : (
                              filteredBins.map((b, i) => {
                                const isActive = binActiveIndex === i;
                                const isSelected = form.binId === b.id;
                                return (
                                  <button
                                    key={b.id}
                                    type="button"
                                    onClick={() => pickBin(b)}
                                    onMouseEnter={() => setBinActiveIndex(i)}
                                    className={`flex w-full cursor-pointer flex-col items-start rounded-lg border-none px-3 py-2 text-left transition ${
                                      isActive
                                        ? "bg-emerald-50 dark:bg-emerald-900/30"
                                        : isSelected
                                          ? "bg-slate-50 dark:bg-slate-800"
                                          : "bg-transparent hover:bg-slate-50 dark:hover:bg-slate-800"
                                    }`}
                                  >
                                    <span className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                                      {b.name}
                                    </span>
                                    <span className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                      {b.location}
                                    </span>
                                  </button>
                                );
                              })
                            )}
                          </div>
                        </div>
                      )}

                      {/* Selected bin status strip */}
                      {selectedBin && (
                        <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 text-[11px] dark:border-slate-700 dark:bg-slate-800/40">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${binStatusBadge(selectedBin.status).className}`}
                          >
                            {binStatusBadge(selectedBin.status).label}
                          </span>
                          {selectedBin.fill != null && (
                            <span className="flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300">
                              <Gauge className="h-3 w-3" />
                              {selectedBin.fill}%
                            </span>
                          )}
                          {selectedBin.battery != null && (
                            <span className="flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300">
                              <Battery className="h-3 w-3" />
                              {selectedBin.battery}%
                            </span>
                          )}
                        </div>
                      )}

                      {!form.binId && (
                        <p className="m-0 mt-1.5 text-[11px] text-amber-600 dark:text-amber-400">
                          {t("maintenance.form.binRequired")}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t("maintenance.form.issueType")}
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {ISSUE_TYPES.map(({ value, icon: Icon }) => {
                          const active = form.issueType === value;
                          return (
                            <button
                              key={value}
                              type="button"
                              onClick={() =>
                                setForm({ ...form, issueType: value })
                              }
                              className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-3 text-left text-xs font-semibold transition ${
                                active
                                  ? "border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-900/30 dark:text-emerald-300"
                                  : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300"
                              }`}
                            >
                              <Icon className="h-4 w-4 shrink-0" />
                              {t(`maintenance.issues.${value}`)}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {t("maintenance.form.description")}
                      </label>
                      <textarea
                        value={form.description}
                        onChange={(e) =>
                          setForm({ ...form, description: e.target.value })
                        }
                        rows={5}
                        placeholder={t(
                          "maintenance.form.descriptionPlaceholder",
                        )}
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
                    onClick={closeModal}
                    className="cursor-pointer rounded-xl border border-slate-200 bg-transparent px-5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    {t("common.cancel")}
                  </button>
                  <button
                    type="submit"
                    form="maintenance-report-form"
                    disabled={
                      submitting || submittedSuccessfully || !form.binId
                    }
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
        )}
      </AnimatePresence>

      {/* Detail modal */}
      <AnimatePresence>
        {detail && (
          <motion.div
            key="detail-backdrop"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
            {...backdropMotion}
            onClick={() => setDetail(null)}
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
                    {binName(detail)} ·{" "}
                    {t(`maintenance.issues.${detail.issueType}`)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDetail(null)}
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
                  <div className="flex items-center gap-0">
                    {TIMELINE.map((step, i) => {
                      const done = i <= activeIdx;
                      const current = i === activeIdx;
                      const cfg = statusConfig[step];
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
                              {done ? (
                                <CheckCircle2 className="h-4 w-4" />
                              ) : (
                                i + 1
                              )}
                            </div>
                            <span
                              className={`text-center text-[10px] font-semibold ${
                                done
                                  ? cfg.color
                                  : "text-slate-400 dark:text-slate-500"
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
                      {/* Only render admin name if your MaintenanceRequest has resolvedBy */}
                      {(detail as { resolvedBy?: string | null }).resolvedBy ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700/80 dark:text-emerald-400/80">
                          <UserRound className="h-3 w-3" />
                          {
                            (detail as { resolvedBy?: string | null })
                              .resolvedBy
                          }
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
                  onClick={() => setDetail(null)}
                  className="w-full cursor-pointer rounded-xl border-none bg-slate-100 py-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
                >
                  {t("maintenance.detail.close")}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
