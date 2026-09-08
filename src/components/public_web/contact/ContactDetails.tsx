import { Clock, MapPin, MessageSquare } from "lucide-react";

const details = [
  {
    icon: MessageSquare,
    title: "Product Inquiries",
    description:
      "Learn more about our Smart Bin products and find the right solution for your needs.",
    colorClass: "bg-blue-100 text-blue-700",
  },
  {
    icon: MapPin,
    title: "Installation Support",
    description:
      "Get assistance with deployment, setup, and integration of Smart Bin systems.",
    colorClass: "bg-emerald-100 text-emerald-700",
  },
  {
    icon: Clock,
    title: "Technical Support",
    description:
      "Our team is ready to help with any technical questions or issues.",
    colorClass: "bg-cyan-100 text-cyan-700",
  },
];

type ContactDetailsProps = {
  heading?: string;
  intro?: string;
};

export default function ContactDetails({
  heading = "Let's build something great together",
  intro,
}: ContactDetailsProps) {
  return (
    <div className="rounded-[2rem] border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-cyan-50 p-6 shadow-lg shadow-slate-200/60 sm:p-8 dark:border-slate-700 dark:from-slate-900 dark:via-slate-800 dark:to-slate-700 dark:text-slate-100">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600 dark:text-cyan-300">
        Why Contact Us?
      </p>
      <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
        {heading}
      </h2>
      {intro && (
        <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-600 dark:text-slate-300">
          {intro}
        </p>
      )}

      <div className="mt-6 grid gap-4">
        {details.map((detail) => {
          const Icon = detail.icon;
          return (
            <div
              key={detail.title}
              className="rounded-[1.5rem] border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-cyan-50 p-5 shadow-sm shadow-slate-200/40 dark:border-slate-700 dark:from-slate-800 dark:via-slate-800 dark:to-slate-700 dark:bg-slate-950"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${detail.colorClass}`}
                >
                  <Icon size={18} />
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  {detail.title}
                </h3>
              </div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {detail.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
