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

const DEFAULT_EYEBROW = "What is SmartBin?";
const DEFAULT_HEADING = "Waste operations you can actually see";
const DEFAULT_BODY =
  "SmartBin combines connected sensors, communication networks, and a digital platform so operators know what is happening at every bin and can act with confidence — resulting in better planning and cleaner public spaces.";

const DEFAULT_STEPS: CmsCardItem[] = [
  {
    icon: "Radio",
    title: "Sense",
    description: "Sensors inside each bin measure fill level in real time.",
  },
  {
    icon: "Wifi",
    title: "Connect",
    description: "Readings are sent securely to the SmartBin platform.",
  },
  {
    icon: "BarChart3",
    title: "Act",
    description:
      "Teams see which bins need service and plan collection before overflow.",
  },
];

export default function AboutWhatIs({
  smartbinImage,
  eyebrow = DEFAULT_EYEBROW,
  heading = DEFAULT_HEADING,
  body = DEFAULT_BODY,
  steps,
}: AboutWhatIsProps) {
  const items = steps?.length ? steps : DEFAULT_STEPS;

  return (
    <section
      id="how-it-works"
      className="scroll-mt-24 pt-20"
      aria-labelledby="about-what-is-heading"
    >
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-700 dark:text-cyan-300">
            {eyebrow}
          </p>
          <h2
            id="about-what-is-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-slate-100"
          >
            {heading}
          </h2>
          <p className="mt-5 whitespace-pre-line text-base leading-7 text-slate-600 dark:text-slate-300">
            {body}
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
            alt="SmartBin unit with fill-level sensor"
            loading="lazy"
            className="h-auto max-h-120 w-full rounded-[1.25rem] object-contain"
          />
        </div>
      </div>
    </section>
  );
}
