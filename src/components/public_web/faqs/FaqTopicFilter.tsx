import type { FaqType } from "../../../types/cms";
import { FAQ_TOPICS } from "./faqTopics";

interface FaqTopicFilterProps {
  selected: FaqType | null;
  counts: Record<FaqType, number>;
  total: number;
  onSelect: (type: FaqType | null) => void;
}

/**
 * A single row of topic tabs. Topics with no published FAQs are hidden so
 * visitors never land on an empty category. The selected topic stays visible
 * even when a search leaves it at zero; the page never selects a topic that
 * has no published FAQs at all.
 */
export default function FaqTopicFilter({
  selected,
  counts,
  total,
  onSelect,
}: FaqTopicFilterProps) {
  const options = [
    { type: null, label: "All", count: total },
    ...FAQ_TOPICS.filter(
      (topic) => counts[topic.type] > 0 || topic.type === selected,
    ).map((topic) => ({ ...topic, count: counts[topic.type] })),
  ];

  return (
    <nav aria-label="FAQ topics">
      <ul className="flex flex-wrap justify-center gap-2">
        {options.map((option) => {
          const active = option.type === selected;
          return (
            <li key={option.label}>
              <button
                type="button"
                onClick={() => onSelect(option.type)}
                aria-pressed={active}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-blue-600 text-white dark:bg-cyan-500 dark:text-slate-950"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {option.label}
                <span
                  className={`text-xs ${
                    active
                      ? "text-white/80 dark:text-slate-900/70"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {option.count}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
