import { BarChart3, Radio, Wifi } from "lucide-react";

const steps = [
  {
    title: "Sense",
    description:
      "Smart sensors detect fill levels and site conditions in real time.",
    icon: Radio,
  },
  {
    title: "Connect",
    description:
      "Live data flows securely to the platform for immediate visibility.",
    icon: Wifi,
  },
  {
    title: "Act",
    description:
      "Teams use the insight to plan service, prevent overflow, and improve performance.",
    icon: BarChart3,
  },
];

export default function AboutHowItWorks() {
  return (
    <section className="pb-16">
      <div className="rounded-[2rem] border border-slate-200 bg-gradient-to-br from-slate-100 via-white to-slate-200 p-6 text-slate-900 shadow-xl shadow-slate-300/50 sm:p-8 lg:p-10 dark:border-slate-700 dark:from-slate-900 dark:via-slate-800 dark:to-slate-700 dark:text-white dark:shadow-slate-950/20">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-700 dark:text-cyan-300">
            How it works
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            A simple path from data capture to better decisions
          </h2>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="rounded-[1.5rem] border border-slate-200 bg-gradient-to-br from-white/90 via-slate-50/90 to-cyan-50/90 p-6 shadow-sm backdrop-blur dark:border-white/10 dark:from-white/10 dark:via-white/5 dark:to-white/5"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cyan-100 text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-300">
                  <Icon size={22} />
                </div>
                <h3 className="mt-4 text-xl font-semibold text-slate-900 dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
