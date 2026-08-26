import { Cloud, Database, Radio, Wifi } from "lucide-react";

const supportItems = [
  { title: "Sensors", icon: Radio },
  { title: "Connectivity", icon: Wifi },
  { title: "Cloud", icon: Cloud },
  { title: "Monitoring", icon: Database },
];

export default function AboutSupport() {
  return (
    <section className="pb-16">
      <div className="rounded-4xl border border-slate-200 bg-linear-to-br from-sky-50 via-white to-cyan-50 px-6 py-10 text-slate-900 shadow-2xl shadow-slate-300/50 sm:px-8 lg:px-10 dark:border-slate-700 dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 dark:text-white dark:shadow-slate-950/20">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-700 dark:text-cyan-300">
          Connected technology
        </p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          Sensors, connectivity, cloud, and monitoring working together
        </h2>
        <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600 dark:text-slate-300">
          Smart Bin combines connected sensors, communication technologies,
          backend services, and dashboards to support smarter waste management.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {supportItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-[1.25rem] border border-slate-200 bg-white/80 p-5 text-center shadow-sm dark:border-white/10 dark:bg-white/5"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-cyan-100 text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-300">
                  <Icon size={22} />
                </div>
                <p className="mt-3 font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
