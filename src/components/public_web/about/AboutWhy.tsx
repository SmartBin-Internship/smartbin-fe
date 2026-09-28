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

const DEFAULT_EYEBROW = "Why it matters";
const DEFAULT_HEADING = "Practical benefits for cities and teams";
const DEFAULT_VISION =
  "To contribute to cleaner, smarter, and more sustainable cities through connected waste management technology.";
const DEFAULT_MISSION =
  "To provide smart technology that helps organizations monitor waste more effectively, improve collection management, and make better use of data.";

const DEFAULT_BENEFITS: CmsCardItem[] = [
  {
    icon: "Activity",
    title: "Real-time monitoring",
    description: "Know every bin's fill level without a site visit.",
  },
  {
    icon: "Truck",
    title: "Smarter collection",
    description: "Service the bins that need it, skip the ones that don't.",
  },
  {
    icon: "BarChart3",
    title: "Data-driven decisions",
    description: "Use fill history to plan routes, capacity, and placement.",
  },
  {
    icon: "Leaf",
    title: "Cleaner cities",
    description: "Prevent overflow and keep public spaces clean.",
  },
];

export default function AboutWhy({
  eyebrow = DEFAULT_EYEBROW,
  heading = DEFAULT_HEADING,
  vision = DEFAULT_VISION,
  mission = DEFAULT_MISSION,
  cards,
}: AboutWhyProps) {
  const benefits = cards?.length ? cards : DEFAULT_BENEFITS;

  return (
    <section className="pt-20" aria-labelledby="about-why-heading">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-700 dark:text-cyan-300">
          {eyebrow}
        </p>
        <h2
          id="about-why-heading"
          className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-slate-100"
        >
          {heading}
        </h2>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-6 rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/60 sm:p-8 dark:border-slate-700 dark:bg-slate-900 dark:shadow-slate-950/40">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
              Our vision
            </h3>
            <p className="mt-2 whitespace-pre-line text-lg leading-8 text-slate-800 dark:text-slate-200">
              {vision}
            </p>
          </div>
          <div className="border-t border-slate-200 pt-6 dark:border-slate-700">
            <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
              Our mission
            </h3>
            <p className="mt-2 whitespace-pre-line text-lg leading-8 text-slate-800 dark:text-slate-200">
              {mission}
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
