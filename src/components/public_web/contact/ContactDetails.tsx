import { useTranslation } from "react-i18next";
import { getCardIcon } from "../../../lib/cardIcons";
import type { CmsCardItem } from "../../../types/cms";

/**
 * Cards the section falls back to when the CMS has none; their copy lives
 * under `public.contact.details.cards`.
 */
const DEFAULT_CARDS = [
  { icon: "MessageSquare", key: "inquiries" },
  { icon: "MapPin", key: "installation" },
  { icon: "Clock", key: "technical" },
];

/**
 * Icon tints, applied by position rather than stored per card: editors pick a
 * card's icon, not its colour, so the palette stays consistent however many
 * cards they add.
 */
const CARD_TINTS = [
  "bg-blue-100 text-blue-700",
  "bg-emerald-100 text-emerald-700",
  "bg-cyan-100 text-cyan-700",
];

type ContactDetailsProps = {
  eyebrow?: string;
  heading?: string;
  intro?: string;
  cards?: CmsCardItem[];
};

export default function ContactDetails({
  eyebrow: eyebrowProp,
  heading: headingProp,
  intro,
  cards,
}: ContactDetailsProps) {
  const { t } = useTranslation();
  const eyebrow = eyebrowProp ?? t("public.contact.details.eyebrow");
  const heading = headingProp ?? t("public.contact.details.heading");
  const details: CmsCardItem[] = cards?.length
    ? cards
    : DEFAULT_CARDS.map(({ icon, key }) => ({
        icon,
        title: t(`public.contact.details.cards.${key}.title`),
        description: t(`public.contact.details.cards.${key}.description`),
      }));

  return (
    <div className="rounded-[2rem] border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-cyan-50 p-6 shadow-lg shadow-slate-200/60 sm:p-8 lg:p-10 dark:border-slate-700 dark:from-slate-900 dark:via-slate-800 dark:to-slate-700 dark:text-slate-100">
      <div className="text-center">
        {eyebrow && (
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600 dark:text-cyan-300">
            {eyebrow}
          </p>
        )}
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
          {heading}
        </h2>
        {intro && (
          <p className="mx-auto mt-3 max-w-2xl whitespace-pre-line text-sm leading-6 text-slate-600 dark:text-slate-300">
            {intro}
          </p>
        )}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {details.map((detail, index) => {
          const Icon = getCardIcon(detail.icon);
          return (
            <div
              key={`${detail.title}-${index}`}
              className="rounded-[1.5rem] border border-slate-200 bg-white p-6 text-center shadow-sm shadow-slate-200/40 dark:border-slate-700 dark:bg-slate-950 dark:shadow-slate-950/20"
            >
              <div
                className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${
                  CARD_TINTS[index % CARD_TINTS.length]
                }`}
              >
                <Icon size={22} />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-950 dark:text-white">
                {detail.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                {detail.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
