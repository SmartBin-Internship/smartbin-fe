import { ChevronDown, HelpCircle } from "lucide-react";
import { cmsService } from "../../../services/cms.service";
import { useAsync } from "../../../hooks/useAsync";

const fallbackQuestions = [
  {
    question: "What is a Smart Bin?",
    answer:
      "A Smart Bin is a connected waste-management solution that helps teams monitor capacity, improve collection planning, and keep public spaces cleaner.",
  },
  {
    question: "Can Smart Bin work for my location?",
    answer:
      "Yes. We can help plan solutions for offices, schools, public spaces, commercial areas, and other locations. Send us a few details and our team will recommend the right setup.",
  },
  {
    question: "Do you provide installation and support?",
    answer:
      "Our team can support deployment, setup, and ongoing technical questions. Contact us with your project details so we can guide you through the next steps.",
  },
  {
    question: "How quickly will I receive a reply?",
    answer:
      "We aim to respond during business hours, Monday through Friday from 8:00 AM to 5:00 PM.",
  },
];

export default function ContactFAQ() {
  const { data } = useAsync(
    (signal) => cmsService.getFaqs(undefined, signal),
    [],
  );

  const questions =
    data && data.length > 0
      ? data.map((faq) => ({ question: faq.question, answer: faq.answer }))
      : fallbackQuestions;

  return (
    <section
      id="faqs"
      className="scroll-mt-24 pb-16"
      aria-labelledby="faq-heading"
    >
      <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/50 sm:p-8 lg:p-10 dark:border-slate-700 dark:bg-slate-900">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3 text-blue-600 dark:text-cyan-300">
            <HelpCircle size={20} aria-hidden="true" />
            <p className="text-sm font-semibold uppercase tracking-[0.3em]">
              FAQs
            </p>
          </div>
          <h2
            id="faq-heading"
            className="mt-3 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white"
          >
            Quick answers before you write
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base dark:text-slate-300">
            Start here for the questions we hear most often. If you still need
            help, our team is just below.
          </p>
        </div>

        <div className="mt-8 grid gap-3 md:grid-cols-2">
          {questions.map((item) => (
            <details
              key={item.question}
              className="group rounded-2xl border border-slate-200 bg-slate-50 transition-colors open:border-blue-200 open:bg-blue-50/60 dark:border-slate-700 dark:bg-slate-950 dark:open:border-cyan-800 dark:open:bg-cyan-950/30"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-sm font-semibold text-slate-900 marker:hidden [&::-webkit-details-marker]:hidden dark:text-white">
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
      </div>
    </section>
  );
}
