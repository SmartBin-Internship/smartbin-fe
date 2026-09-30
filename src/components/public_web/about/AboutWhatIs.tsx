import { useTranslation } from "react-i18next";
import { getCardIcon } from "../../../lib/cardIcons";
import type { CmsCardItem } from "../../../types/cms";

type AboutWhatIsProps = {
  smartbinImage: string;
  eyebrow?: string;
  heading?: string;
  body?: string;
  /** How-it-works steps from the CMS; the defaults below when empty. */
  steps?: CmsCardItem[];
};

/** Built-in steps; their copy lives under `public.about.whatIs.steps`. */
const DEFAULT_STEPS = [
  { icon: "Radio", key: "sense" },
  { icon: "Wifi", key: "connect" },
  { icon: "BarChart3", key: "act" },
];

export default function AboutWhatIs({
  smartbinImage,
  eyebrow,
  heading,
  body,
  steps,
}: AboutWhatIsProps) {
  const { t } = useTranslation();
  const items: CmsCardItem[] = steps?.length
    ? steps
    : DEFAULT_STEPS.map(({ icon, key }) => ({
        icon,
        title: t(`public.about.whatIs.steps.${key}.title`),
        description: t(`public.about.whatIs.steps.${key}.description`),
      }));

  return (
    <section
      id="how-it-works"
      className="scroll-mt-24 pt-20"
      aria-labelledby="about-what-is-heading"
    >
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-700 dark:text-cyan-300">
            {eyebrow ?? t("public.about.whatIs.eyebrow")}
          </p>
          <h2
            id="about-what-is-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-slate-100"
          >
            {heading ?? t("public.about.whatIs.heading")}
          </h2>
          <p className="mt-5 whitespace-pre-line text-base leading-7 text-slate-600 dark:text-slate-300">
            {body ?? t("public.about.whatIs.body")}
          </p>

          <ol className="mt-8 space-y-5">
            {items.map((step, index) => {
              const Icon = getCardIcon(step.icon);
              return (
                <li key={`${step.title}-${index}`} className="flex gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cyan-100 text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-300">
                    <Icon size={20} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">
                      <span className="text-cyan-700 dark:text-cyan-300">
                        {index + 1}.
                      </span>{" "}
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {step.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white p-3 shadow-lg shadow-slate-200/60 dark:border-slate-700 dark:bg-slate-900 dark:shadow-slate-950/40">
          <img
            src={smartbinImage}
            alt={t("public.about.whatIs.imageAlt")}
            loading="lazy"
            className="h-auto max-h-120 w-full rounded-[1.25rem] object-contain"
          />
        </div>
      </div>
    </section>
  );
}
