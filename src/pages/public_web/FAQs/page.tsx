import {
  ArrowRight,
  HelpCircle,
  MessageCircle,
  RotateCw,
  Search,
  SearchX,
  X,
} from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router-dom";
import {
  FAQ_TOPICS,
  FaqList,
  FaqTopicFilter,
  getFaqTopic,
  isFaqType,
} from "../../../components/public_web/faqs";
import { useAsync } from "../../../hooks/useAsync";
import { usePublicLang } from "../../../hooks/usePublicLang";
import { cmsService } from "../../../services/cms.service";
import type { FaqType } from "../../../types/cms";

function emptyCounts(): Record<FaqType, number> {
  return Object.fromEntries(
    FAQ_TOPICS.map((topic) => [topic.type, 0]),
  ) as Record<FaqType, number>;
}

export function FAQs() {
  const { t } = useTranslation();
  // Topic and search live in the URL so a filtered view can be shared or
  // linked to directly (e.g. `/faqs?type=installation`).
  const [searchParams, setSearchParams] = useSearchParams();
  const typeParam = searchParams.get("type");
  const selectedType = isFaqType(typeParam) ? typeParam : null;
  const query = searchParams.get("q") ?? "";

  // Fetch every FAQ once and filter client-side so topic counts are available
  // and switching topics is instant.
  const lang = usePublicLang();
  const { data, loading, error, reload } = useAsync(
    (signal) => cmsService.getFaqs({ lang }, signal),
    [lang],
  );

  const faqs = useMemo(
    () => [...(data ?? [])].sort((a, b) => a.order - b.order),
    [data],
  );

  const normalizedQuery = query.trim().toLowerCase();
  const searched = useMemo(
    () =>
      normalizedQuery
        ? faqs.filter(
            (faq) =>
              faq.question.toLowerCase().includes(normalizedQuery) ||
              faq.answer.toLowerCase().includes(normalizedQuery),
          )
        : faqs,
    [faqs, normalizedQuery],
  );

  const counts = useMemo(() => {
    const result = emptyCounts();
    for (const faq of searched) result[faq.type] += 1;
    return result;
  }, [searched]);

  const visible = selectedType
    ? searched.filter((faq) => faq.type === selectedType)
    : searched;

  const updateParams = (next: { type?: FaqType | null; q?: string }) => {
    const params = new URLSearchParams(searchParams);
    if (next.type !== undefined) {
      if (next.type) params.set("type", next.type);
      else params.delete("type");
    }
    if (next.q !== undefined) {
      if (next.q) params.set("q", next.q);
      else params.delete("q");
    }
    // Typing shouldn't flood the history stack; topic changes should be
    // back-button friendly.
    setSearchParams(params, { replace: next.q !== undefined });
  };

  const selectedTopic = selectedType ? getFaqTopic(selectedType) : null;
  const hasFilters = Boolean(selectedType || normalizedQuery);

  return (
    <div>
      <section className="pb-10">
        <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-gradient-to-br from-sky-50 via-white to-cyan-50 p-8 shadow-[0_25px_80px_-35px_rgba(2,132,199,0.35)] sm:p-10 lg:p-12 dark:border-slate-700 dark:from-slate-950 dark:via-slate-900 dark:to-slate-800">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.25),_transparent_38%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.22),_transparent_30%)]" />
          <div className="relative mx-auto max-w-2xl text-center">
            <div className="flex items-center justify-center gap-3 text-blue-600 dark:text-cyan-300">
              <HelpCircle size={20} aria-hidden="true" />
              <p className="text-sm font-semibold uppercase tracking-[0.3em]">
                {t("public.faqs.eyebrow")}
              </p>
            </div>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl dark:text-white">
              {t("public.faqs.heading")}
            </h1>
            <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg dark:text-slate-300">
              {t("public.faqs.body")}
            </p>

            <form
              role="search"
              onSubmit={(event) => event.preventDefault()}
              className="relative mt-8"
            >
              <label htmlFor="faq-search" className="sr-only">
                {t("public.faqs.searchLabel")}
              </label>
              <Search
                size={20}
                className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="faq-search"
                type="search"
                value={query}
                onChange={(event) => updateParams({ q: event.target.value })}
                placeholder={t("public.faqs.searchPlaceholder")}
                autoComplete="off"
                className="w-full rounded-full border border-slate-200 bg-white py-4 pl-14 pr-12 text-base text-slate-900 shadow-lg shadow-slate-200/60 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:shadow-none dark:focus:border-cyan-600 dark:focus:ring-cyan-950 [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => updateParams({ q: "" })}
                  aria-label={t("public.faqs.clearSearch")}
                  className="absolute right-4 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </form>
          </div>
        </div>
      </section>

      <section
        className="mx-auto max-w-3xl pb-16"
        aria-label={t("public.faqs.heading")}
      >
        {loading ? (
          <div aria-busy="true">
            <div className="flex flex-wrap justify-center gap-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-9 w-24 animate-pulse rounded-full bg-slate-100 dark:bg-slate-800"
                />
              ))}
            </div>
            <div className="mt-8 space-y-px overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="h-16 animate-pulse bg-slate-100 dark:bg-slate-800"
                />
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center rounded-[2rem] border border-slate-200 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900">
            <p className="font-semibold text-slate-950 dark:text-white">
              {t("public.faqs.loadError")}
            </p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {t("public.common.checkConnection")}
            </p>
            <button
              type="button"
              onClick={reload}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
            >
              <RotateCw size={16} aria-hidden="true" />{" "}
              {t("public.common.tryAgain")}
            </button>
          </div>
        ) : (
          <div>
            <FaqTopicFilter
              selected={selectedType}
              counts={counts}
              total={searched.length}
              onSelect={(type) => updateParams({ type })}
            />

            <div className="mb-4 mt-8 flex items-center justify-between gap-3">
              <p
                className="text-sm text-slate-500 dark:text-slate-400"
                aria-live="polite"
              >
                {t("public.faqs.count", { count: visible.length })}
                {selectedTopic &&
                  t("public.faqs.inTopic", {
                    topic: t(selectedTopic.labelKey),
                  })}
                {normalizedQuery &&
                  t("public.faqs.matching", { query: query.trim() })}
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={() => updateParams({ type: null, q: "" })}
                  className="text-sm font-semibold text-blue-700 transition hover:text-blue-900 dark:text-cyan-300 dark:hover:text-cyan-200"
                >
                  {t("public.faqs.clearFilters")}
                </button>
              )}
            </div>

            <div>
              {visible.length > 0 ? (
                <FaqList
                  // Remount on filter change so a stale open answer resets.
                  key={`${selectedType ?? "all"}|${normalizedQuery}`}
                  faqs={visible}
                  showTopic={!selectedType}
                />
              ) : (
                <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 px-6 py-14 text-center dark:border-slate-700">
                  <SearchX
                    size={32}
                    className="text-slate-400"
                    aria-hidden="true"
                  />
                  <p className="mt-4 font-semibold text-slate-950 dark:text-white">
                    {faqs.length === 0
                      ? t("public.faqs.emptyNone")
                      : t("public.faqs.emptyNoMatch")}
                  </p>
                  <p className="mt-2 max-w-sm text-sm text-slate-600 dark:text-slate-300">
                    {faqs.length === 0
                      ? t("public.faqs.emptyNoneHint")
                      : t("public.faqs.emptyNoMatchHint")}
                  </p>
                  {hasFilters && (
                    <button
                      type="button"
                      onClick={() => updateParams({ type: null, q: "" })}
                      className="mt-6 rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      {t("public.faqs.clearFilters")}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      <section className="mx-auto max-w-3xl pb-4">
        <div className="flex flex-col items-start justify-between gap-5 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 dark:bg-slate-800 dark:text-cyan-300">
              <MessageCircle size={20} aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-950 dark:text-white">
                {t("public.faqs.notFoundTitle")}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {t("public.faqs.notFoundBody")}
              </p>
            </div>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
          >
            {t("public.faqs.contactSupport")}{" "}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
