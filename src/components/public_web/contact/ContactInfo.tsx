import { HelpCircle, Phone, MapPin, Clock, ArrowDown } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

type ContactInfoProps = {
  phone?: string;
  location?: string;
  hours?: string;
};

/**
 * The row of cards under the banner. Only the three values are CMS-edited (the
 * `contact/info` section); each card's icon, title and caption are fixed, and
 * the FAQs card is a link to the FAQ page rather than contact information, so
 * the admin editor deliberately offers no fields for it.
 */
export default function ContactInfo({
  phone = "+855 12 345 678",
  location,
  hours,
}: ContactInfoProps) {
  const { t } = useTranslation();
  const contactInfo = [
    {
      key: "faqs",
      icon: HelpCircle,
      title: t("public.contact.info.faqsTitle"),
      value: t("public.contact.info.faqsValue"),
      description: t("public.contact.info.faqsDescription"),
      href: "/faqs",
    },
    {
      key: "phone",
      icon: Phone,
      title: t("public.contact.info.phoneTitle"),
      value: phone,
      description: t("public.contact.info.phoneDescription"),
    },
    {
      key: "location",
      icon: MapPin,
      title: t("public.contact.info.locationTitle"),
      value: location ?? t("public.contact.info.locationValue"),
      description: t("public.contact.info.locationDescription"),
    },
    {
      key: "hours",
      icon: Clock,
      title: t("public.contact.info.hoursTitle"),
      value: hours ?? t("public.contact.info.hoursValue"),
      description: t("public.contact.info.hoursDescription"),
    },
  ];

  return (
    <section className="pb-16">
      <div className="rounded-[2rem] border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-cyan-50 p-6 shadow-lg shadow-slate-200/60 dark:border-slate-700 dark:from-slate-900 dark:via-slate-800 dark:to-slate-700 dark:text-slate-100 sm:p-8 lg:p-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {contactInfo.map((info) => {
            const Icon = info.icon;
            const cardContent = (
              <>
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-700 dark:bg-slate-800 dark:text-blue-300">
                  <Icon size={22} />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-950 dark:text-slate-100">
                  {info.title}
                </h3>
                <p className="mt-1 text-sm font-medium text-blue-600 dark:text-blue-300">
                  {info.value}
                </p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  {info.description}
                </p>
                {info.href && (
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-cyan-300">
                    {t("public.contact.info.viewFaqs")}{" "}
                    <ArrowDown size={13} aria-hidden="true" />
                  </span>
                )}
              </>
            );

            if (info.href) {
              return (
                <Link
                  key={info.key}
                  to={info.href}
                  className="rounded-[1.5rem] border border-slate-200 bg-white p-6 text-center shadow-sm shadow-slate-200/40 dark:border-slate-700 dark:bg-slate-950 dark:shadow-slate-950/20"
                >
                  {cardContent}
                </Link>
              );
            }

            return (
              <div
                key={info.key}
                className="rounded-[1.5rem] border border-slate-200 bg-white p-6 text-center shadow-sm shadow-slate-200/40 dark:border-slate-700 dark:bg-slate-950 dark:shadow-slate-950/20"
              >
                {cardContent}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
