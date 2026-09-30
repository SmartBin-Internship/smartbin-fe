import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { useTranslation } from "react-i18next";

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
export default function ContactHero(props: ContactHeroProps) {
  const { t } = useTranslation();
  const eyebrow = props.eyebrow ?? t("public.contact.hero.eyebrow");
  const heading = props.heading ?? t("public.contact.hero.heading");
  const body = props.body ?? t("public.contact.hero.body");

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
              {t("public.contact.hero.readFaqs")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
