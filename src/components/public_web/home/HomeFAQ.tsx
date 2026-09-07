import { ArrowRight, ChevronDown, HelpCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { cmsService } from "../../../services/cms.service";
import { useAsync } from "../../../hooks/useAsync";

const fallbackQuestions = [
  {
    question: "What is a Smart Bin?",
    answer:
      "A connected waste-management solution that helps teams monitor capacity and plan collections more efficiently.",
  },
  {
    question: "Can Smart Bin work for my location?",
    answer:
      "Yes. We support offices, schools, public spaces, commercial areas, and other locations with tailored solutions.",
  },
  {
    question: "Do you provide installation and support?",
    answer:
      "Our team can help with deployment, setup, integration, and ongoing technical questions.",
  },
];

export default function HomeFAQ() {
  const { data } = useAsync(
    (signal) => cmsService.getFaqs(undefined, signal),
    [],
  );

  const questions =
    data && data.length > 0
      ? data
          .slice(0, 3)
          .map((faq) => ({ question: faq.question, answer: faq.answer }))
      : fallbackQuestions;

  return (
    <section className="mt-10 rounded-[2rem] border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-cyan-50 px-6 py-10 shadow-sm sm:px-8 lg:px-12 dark:border-slate-700 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3 text-blue-600 dark:text-cyan-300">
            <HelpCircle size={20} aria-hidden="true" />
            <p className="text-sm font-semibold uppercase tracking-[0.3em]">
              Need to know?
            </p>
          </div>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
            Questions before you get started?
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base dark:text-slate-300">
            Here are a few quick answers about Smart Bin. Explore all FAQs or
            contact our team when you are ready.
          </p>
        </div>
        <Link
          to="/faqs"
          className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-blue-700 transition hover:text-blue-900 dark:text-cyan-300 dark:hover:text-cyan-200"
        >
          View all FAQs <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-8 grid gap-3 lg:grid-cols-3">
        {questions.map((item) => (
          <details
            key={item.question}
            className="group rounded-2xl border border-slate-200 bg-white/80 transition-colors open:border-blue-200 open:bg-blue-50/60 dark:border-slate-700 dark:bg-slate-950/60 dark:open:border-cyan-800 dark:open:bg-cyan-950/30"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5 text-sm font-semibold text-slate-900 marker:hidden [&::-webkit-details-marker]:hidden dark:text-white">
              {item.question}
              <ChevronDown
                size={18}
                className="shrink-0 text-slate-400 transition-transform group-open:rotate-180 dark:text-slate-500"
                aria-hidden="true"
              />
            </summary>
            <p className="px-5 pb-5 text-sm leading-6 text-slate-600 dark:text-slate-300">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
