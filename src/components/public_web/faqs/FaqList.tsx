import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { CmsFaq } from "../../../types/cms";
import { getFaqTopic } from "./faqTopics";

interface FaqListProps {
  faqs: CmsFaq[];
  /** Show each question's topic (useful when viewing all topics at once). */
  showTopic: boolean;
}

/** Plain accordion of FAQs where only one answer is open at a time. */
export default function FaqList({ faqs, showTopic }: FaqListProps) {
  const { t } = useTranslation();
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-900">
      {faqs.map((faq) => {
        const open = openId === faq.id;
        const panelId = `faq-panel-${faq.id}`;
        const buttonId = `faq-button-${faq.id}`;
        return (
          <li key={faq.id}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenId(open ? null : faq.id)}
                className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition hover:bg-slate-50 sm:px-6 dark:hover:bg-slate-800/60"
              >
                <span>
                  {showTopic && (
                    <span className="mb-1 block text-xs font-medium text-blue-600 dark:text-cyan-400">
                      {t(getFaqTopic(faq.type).labelKey)}
                    </span>
                  )}
                  <span className="block text-base font-semibold text-slate-900 dark:text-white">
                    {faq.question}
                  </span>
                </span>
                {open ? (
                  <Minus
                    size={20}
                    className="shrink-0 text-blue-600 dark:text-cyan-400"
                    aria-hidden="true"
                  />
                ) : (
                  <Plus
                    size={20}
                    className="shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                )}
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!open}
              className="whitespace-pre-line px-5 pb-6 text-[15px] leading-7 text-slate-600 sm:px-6 dark:text-slate-300"
            >
              {faq.answer}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
