import { ArrowRight, HelpCircle, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { ContactFAQ } from "../../../components/public_web/contact";

export function FAQs() {
  return (
    <div>
      <section className="pb-10">
        <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-gradient-to-br from-sky-50 via-white to-cyan-50 p-8 shadow-[0_25px_80px_-35px_rgba(2,132,199,0.35)] sm:p-10 lg:p-12 dark:border-slate-700 dark:from-slate-950 dark:via-slate-900 dark:to-slate-800">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.25),_transparent_38%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.22),_transparent_30%)]" />
          <div className="relative max-w-3xl">
            <div className="flex items-center gap-3 text-blue-600 dark:text-cyan-300">
              <HelpCircle size={20} aria-hidden="true" />
              <p className="text-sm font-semibold uppercase tracking-[0.3em]">
                Help Center
              </p>
            </div>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl dark:text-white">
              Frequently asked questions
            </h1>
            <p className="mt-5 text-base leading-7 text-slate-600 sm:text-lg dark:text-slate-300">
              Find quick answers about Smart Bin solutions, installation, and
              support. Open a question to learn more.
            </p>
            <Link
              to="/contact/message"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
            >
              Still need help? Message us{" "}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <ContactFAQ />

      <section className="pb-4">
        <div className="flex flex-col items-start justify-between gap-5 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 dark:bg-slate-800 dark:text-cyan-300">
              <MessageCircle size={20} aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-950 dark:text-white">
                Couldn’t find your answer?
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Our team is happy to help with your specific situation.
              </p>
            </div>
          </div>
          <Link
            to="/contact/message"
            className="inline-flex items-center gap-2 rounded-full border border-blue-200 px-5 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 dark:border-cyan-800 dark:text-cyan-300 dark:hover:bg-cyan-950/40"
          >
            Contact support <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
