import { Link } from "react-router-dom";
import { ArrowDown, MessageCircle } from "lucide-react";

type ContactHeroProps = {
  eyebrow?: string;
  heading?: string;
  body?: string;
};

/**
 * Defaults are the copy the site shipped before the Contact page was CMS-edited.
 * They render whenever the `contact/hero` section is missing, unpublished or the
 * API is unreachable, so the banner never falls back to an empty box.
 */
export default function ContactHero({
  eyebrow = "Contact Us",
  heading = "Get in Touch",
  body = "Have questions about Smart Bin solutions? We're here to help. Contact our team for product inquiries, support, or partnership opportunities.",
}: ContactHeroProps) {
  return (
    <section className="pb-16">
      <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-gradient-to-br from-sky-50 via-white to-cyan-50 p-8 text-slate-900 shadow-[0_25px_80px_-35px_rgba(2,132,199,0.35)] sm:p-10 lg:p-12 dark:border-slate-700 dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 dark:text-slate-100 dark:shadow-slate-900/20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.25),_transparent_38%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.22),_transparent_30%)]" />
        <div className="relative">
          {eyebrow && (
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600 dark:text-cyan-300">
              {eyebrow}
            </p>
          )}
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl dark:text-white">
            {heading}
          </h1>
          {body && (
            <p className="mt-5 max-w-2xl whitespace-pre-line text-base leading-7 text-slate-600 sm:text-lg dark:text-slate-300">
              {body}
            </p>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/faqs"
              className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
            >
              <MessageCircle size={16} aria-hidden="true" />
              Read FAQs
            </Link>
            <Link
              to="/contact/message"
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white/80 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-400 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:border-cyan-400 dark:hover:text-cyan-300 dark:focus:ring-offset-slate-900"
            >
              Send a message <ArrowDown size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
