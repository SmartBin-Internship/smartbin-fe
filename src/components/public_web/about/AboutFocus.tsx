import { Radio, ShieldCheck, TrendingUp } from "lucide-react";

const pillars = [
  {
    title: "Live visibility",
    description: "Track fill levels and site conditions from anywhere.",
    icon: Radio,
  },
  {
    title: "Fast response",
    description:
      "Alert teams earlier so service can be delivered at the right time.",
    icon: ShieldCheck,
  },
  {
    title: "Smarter planning",
    description:
      "Turn activity trends into better routes and stronger operations.",
    icon: TrendingUp,
  },
];

export default function AboutFocus() {
  return (
    <section className="pb-16">
      <div className="rounded-4xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/60 sm:p-8 lg:p-10 dark:border-slate-700 dark:bg-slate-900 dark:shadow-slate-950/40">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600 dark:text-blue-400">
              Our focus
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-slate-100">
              Three pillars that shape every SmartBin experience
            </h2>
          </div>
          <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
            The platform is built to connect technology, operations, and
            long-term sustainability goals.
          </p>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-[1.5rem] border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-cyan-50 p-6 dark:border-slate-700 dark:from-slate-800 dark:via-slate-800 dark:to-slate-700"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300">
                  <Icon size={22} />
                </div>
                <h3 className="mt-4 text-xl font-semibold text-slate-950 dark:text-slate-100">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
