import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Search, MapPin, Battery, Clock, AlertTriangle, X } from "lucide-react";
import type { BinStatus } from "../../../mock/bins";
import { SmartBinNetworkMap } from "../../../components/public_web/smart-bin-network/SmartBinNetworkMap";
import { publicBinService } from "../../../services/public-bin.service";
import { useAsync } from "../../../hooks/useAsync";
import { usePageContent } from "../../../hooks/usePageContent";

const statusConfig: Record<
  BinStatus,
  { badge: string; text: string; dot: string }
> = {
  available: {
    badge:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
    text: "text-emerald-600 dark:text-emerald-300",
    dot: "bg-emerald-500",
  },
  warning: {
    badge:
      "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
    text: "text-amber-600 dark:text-amber-300",
    dot: "bg-amber-500",
  },
  full: {
    badge: "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300",
    text: "text-rose-600 dark:text-rose-300",
    dot: "bg-rose-500",
  },
  offline: {
    badge: "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300",
    text: "text-slate-500 dark:text-slate-400",
    dot: "bg-slate-400",
  },
};

const filterOptions = [
  "all",
  "available",
  "warning",
  "full",
  "offline",
] as const;

export function LiveMap() {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<(typeof filterOptions)[number]>("all");
  const [selectedBinId, setSelectedBinId] = useState<string | null>(null);

  const {
    data: bins,
    loading,
    error,
  } = useAsync((signal) => publicBinService.getPublicBins(signal), []);

  const { getSection } = usePageContent("livemap");
  const header = getSection("header", {
    heading: t("public.liveMap.heading"),
    body: t("public.liveMap.body"),
  });

  const allBins = useMemo(() => bins ?? [], [bins]);

  const queryMatchedBins = useMemo(() => {
    const normalized = query.toLowerCase().trim();

    return allBins.filter((bin) => {
      const matchesQuery =
        normalized === "" ||
        bin.id.toLowerCase().includes(normalized) ||
        bin.location.toLowerCase().includes(normalized);
      return matchesQuery;
    });
  }, [allBins, query]);

  const counts = useMemo(
    () => ({
      all: queryMatchedBins.length,
      available: queryMatchedBins.filter((bin) => bin.status === "available")
        .length,
      warning: queryMatchedBins.filter((bin) => bin.status === "warning")
        .length,
      full: queryMatchedBins.filter((bin) => bin.status === "full").length,
      offline: queryMatchedBins.filter((bin) => bin.status === "offline")
        .length,
    }),
    [queryMatchedBins],
  );

  const filteredBins = useMemo(() => {
    const statusPriority = {
      full: 0,
      warning: 1,
      offline: 2,
      available: 3,
    } as const;

    return queryMatchedBins
      .filter((bin) => statusFilter === "all" || bin.status === statusFilter)
      .sort((a, b) => statusPriority[a.status] - statusPriority[b.status]);
  }, [queryMatchedBins, statusFilter]);

  const selectedBin = useMemo(
    () => filteredBins.find((bin) => bin.id === selectedBinId) ?? null,
    [filteredBins, selectedBinId],
  );

  useEffect(() => {
    if (
      selectedBinId &&
      !filteredBins.some((bin) => bin.id === selectedBinId)
    ) {
      setSelectedBinId(null);
    }
  }, [filteredBins, selectedBinId]);

  return (
    <div className="space-y-6">
      {/* Header + toolbar */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-600 dark:text-teal-400">
            {t("public.liveMap.eyebrow")}
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-100 sm:text-3xl">
            {header.heading}
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
            {header.body}
          </p>
        </div>

        {/* Search */}
        <label className="relative mt-5 block">
          <span className="sr-only">{t("public.liveMap.searchLabel")}</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("public.liveMap.searchPlaceholder")}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500  focus:ring-2 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-teal-400 dark:focus:ring-teal-500/10"
          />
        </label>

        {/* Status filter chips — doubles as the count summary, so there's no separate stats row */}
        <div className="mt-3 flex flex-wrap gap-2">
          {filterOptions.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setStatusFilter(option)}
              aria-pressed={statusFilter === option}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition ${
                statusFilter === option
                  ? "border-teal-600 bg-teal-600 text-white dark:border-teal-500 dark:bg-teal-500"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:text-white"
              }`}
            >
              {option !== "all" && (
                <span
                  className={`h-1.5 w-1.5 rounded-full ${statusConfig[option].dot}`}
                />
              )}
              {option === "all"
                ? t("public.common.all")
                : t(`public.status.${option}`)}
              <span
                className={`text-xs ${
                  statusFilter === option
                    ? "text-teal-100"
                    : "text-slate-400 dark:text-slate-500"
                }`}
              >
                {counts[option]}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Map + list */}
      <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr] xl:items-start">
        <div className="xl:sticky xl:top-20">
          <SmartBinNetworkMap
            bins={filteredBins}
            selectedBinId={selectedBinId}
            onMarkerClick={setSelectedBinId}
            selectedBin={selectedBin}
          />
        </div>

        <div className="space-y-4">
          {/* Selected bin — only rendered when something is actually selected */}
          {selectedBin && (
            <div className="rounded-2xl border border-teal-200 bg-teal-50/60 p-5 dark:border-teal-800 dark:bg-teal-950/30">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-400">
                    {t("public.liveMap.selectedBin")}
                  </p>
                  <p className="mt-1 text-lg font-semibold text-slate-950 dark:text-slate-100">
                    {selectedBin.id}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {selectedBin.location}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedBinId(null)}
                  aria-label={t("public.liveMap.clearSelection")}
                  className="rounded-full p-1.5 text-slate-400 transition hover:bg-white hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl bg-white p-3 dark:bg-slate-900">
                  <p className="text-lg font-bold text-slate-950 dark:text-slate-100">
                    {selectedBin.fill !== null ? `${selectedBin.fill}%` : "—"}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t("public.liveMap.fill")}
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3 dark:bg-slate-900">
                  <p className="text-lg font-bold text-slate-950 dark:text-slate-100">
                    {selectedBin.battery !== null
                      ? `${selectedBin.battery}%`
                      : "—"}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t("public.liveMap.battery")}
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3 dark:bg-slate-900">
                  <p
                    className={`text-sm font-semibold ${statusConfig[selectedBin.status].text}`}
                  >
                    {t(`public.status.${selectedBin.status}`)}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t("public.liveMap.status")}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                {t("public.liveMap.updated", {
                  time: selectedBin.lastUpdated,
                })}
              </p>

              {selectedBin.actionRequired && (
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-rose-100 p-3 text-sm font-medium text-rose-700 dark:bg-rose-900/30 dark:text-rose-200">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  {t("public.liveMap.actionRequired")}
                </div>
              )}
            </div>
          )}

          {/* Bin list */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t("public.liveMap.count", { count: filteredBins.length })}
              </p>
              {statusFilter !== "all" && (
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                  {t(`public.status.${statusFilter}`)}
                </span>
              )}
            </div>

            <div className="mt-3 max-h-[560px] space-y-2 overflow-y-auto pr-1">
              {loading ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                  {t("public.liveMap.loading")}
                </div>
              ) : error ? (
                <div className="rounded-xl border border-dashed border-rose-300 bg-rose-50 p-5 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
                  {t("public.liveMap.loadError")}
                </div>
              ) : filteredBins.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                  {t("public.liveMap.empty")}
                </div>
              ) : (
                filteredBins.map((bin) => (
                  <button
                    key={bin.id}
                    type="button"
                    onClick={() => setSelectedBinId(bin.id)}
                    aria-pressed={selectedBinId === bin.id}
                    className={`w-full rounded-xl border p-3.5 text-left transition ${
                      selectedBinId === bin.id
                        ? "border-teal-400 bg-teal-50 dark:border-teal-500 dark:bg-teal-950/30"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-slate-700 dark:hover:bg-slate-900"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-950 dark:text-slate-100">
                          {bin.id}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {bin.location}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${statusConfig[bin.status].badge}`}
                      >
                        {t(`public.status.${bin.status}`)}
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <Battery className="h-3.5 w-3.5" />
                        {bin.battery !== null ? `${bin.battery}%` : "—"}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {bin.fill !== null
                          ? t("public.liveMap.fillPct", { value: bin.fill })
                          : t("public.liveMap.na")}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {bin.lastUpdated}
                      </span>
                      {bin.actionRequired && (
                        <span className="flex items-center gap-1 font-medium text-rose-600 dark:text-rose-300">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          {t("public.liveMap.actionNeeded")}
                        </span>
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
