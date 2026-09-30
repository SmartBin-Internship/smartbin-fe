import { useTranslation } from "react-i18next";
import { getCardIcon } from "../../../lib/cardIcons";
import type { CmsCardItem } from "../../../types/cms";

type AboutWhyProps = {
  eyebrow?: string;
  heading?: string;
  vision?: string;
  mission?: string;
  /** Benefit cards from the CMS; the defaults below when empty. */
  cards?: CmsCardItem[];
};

/** Built-in benefit cards; their copy lives under `public.about.why.benefits`. */
const DEFAULT_BENEFITS = [
  { icon: "Activity", key: "monitoring" },
  { icon: "Truck", key: "collection" },
  { icon: "BarChart3", key: "decisions" },
  { icon: "Leaf", key: "cleaner" },
];

export default function AboutWhy({
  eyebrow,
  heading,
  vision,
  mission,
  cards,
}: AboutWhyProps) {
  const { t } = useTranslation();
  const benefits: CmsCardItem[] = cards?.length
    ? cards
    : DEFAULT_BENEFITS.map(({ icon, key }) => ({
        icon,
        title: t(`public.about.why.benefits.${key}.title`),
        description: t(`public.about.why.benefits.${key}.description`),
      }));

  return (
    <section className="pt-20" aria-labelledby="about-why-heading">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-700 dark:text-cyan-300">
          {eyebrow ?? t("public.about.why.eyebrow")}
        </p>
        <h2
          id="about-why-heading"
          className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-slate-100"
        >
          {heading ?? t("public.about.why.heading")}
        </h2>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-6 rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/60 sm:p-8 dark:border-slate-700 dark:bg-slate-900 dark:shadow-slate-950/40">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
              {t("public.about.why.visionTitle")}
            </h3>
            <p className="mt-2 whitespace-pre-line text-lg leading-8 text-slate-800 dark:text-slate-200">
              {vision ?? t("public.about.why.vision")}
            </p>
          </div>
          <div className="border-t border-slate-200 pt-6 dark:border-slate-700">
            <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
              {t("public.about.why.missionTitle")}
            </h3>
            <p className="mt-2 whitespace-pre-line text-lg leading-8 text-slate-800 dark:text-slate-200">
              {mission ?? t("public.about.why.mission")}
            </p>
          </div>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2">
          {benefits.map((benefit, index) => {
            const Icon = getCardIcon(benefit.icon);
            return (
              <li
                key={`${benefit.title}-${index}`}
                className="rounded-3xl border border-slate-200 bg-white/70 p-6 dark:border-slate-700 dark:bg-slate-900/60"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <Icon size={20} aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-semibold text-slate-950 dark:text-slate-100">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {benefit.description}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
