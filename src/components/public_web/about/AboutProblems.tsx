import { AlertTriangle, BarChart3, Leaf, Truck } from "lucide-react";

const problems = [
  {
    icon: AlertTriangle,
    title: "Overflowing bins",
    description:
      "Bins may become full before collection teams are aware of the situation.",
  },
  {
    icon: Truck,
    title: "Inefficient collection",
    description:
      "Collection teams may spend time visiting bins that do not require immediate collection.",
  },
  {
    icon: BarChart3,
    title: "Limited information",
    description:
      "Without real-time data, it can be difficult to understand waste levels and collection patterns.",
  },
  {
    icon: Leaf,
    title: "Environmental impact",
    description:
      "Inefficient waste management can contribute to unclean public spaces and unnecessary resource use.",
  },
];

export default function AboutProblems() {
  return (
    <section className="pb-16">
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[2rem] border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-cyan-50 p-6 shadow-lg shadow-slate-200/60 sm:p-8 dark:border-slate-700 dark:from-slate-900 dark:via-slate-800 dark:to-slate-700 dark:shadow-slate-950/40">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600 dark:text-blue-400">
            The problem
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-slate-100">
            Smarter operations matter when waste systems are under pressure
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">
            Many teams still deal with delayed information, overflowing bins,
            and reactive collection processes. SmartBin helps shift that model
            toward anticipation and control.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {problems.map((problem) => {
            const Icon = problem.icon;
            return (
              <article
                key={problem.title}
                className="rounded-[1.5rem] border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-cyan-50 p-6 shadow-sm dark:border-slate-700 dark:from-slate-800 dark:via-slate-800 dark:to-slate-700"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                  <Icon size={22} />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-950 dark:text-slate-100">
                  {problem.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {problem.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
