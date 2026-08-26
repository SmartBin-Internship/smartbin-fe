const benefits = [
  {
    title: "Real-time monitoring",
    description: "Monitor bin information digitally and respond faster.",
  },
  {
    title: "Better collection management",
    description:
      "Improve collection planning with live operational visibility.",
  },
  {
    title: "Data-driven decisions",
    description: "Use collected information to improve daily operations.",
  },
  {
    title: "Cleaner cities",
    description: "Support cleaner public spaces with smarter interventions.",
  },
];

export default function AboutBenefits() {
  return (
    <section className="pb-16">
      <div className="rounded-4xl border border-slate-200 bg-linear-to-br from-white via-slate-50 to-cyan-50 p-6 shadow-lg shadow-slate-200/60 sm:p-8 lg:p-10 dark:border-slate-700 dark:from-slate-900 dark:via-slate-800 dark:to-slate-700 dark:shadow-slate-950/40">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600 dark:text-blue-400">
          How SmartBin helps
        </p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-slate-100">
          Practical benefits for cities and teams
        </h2>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit) => (
            <article
              key={benefit.title}
              className="rounded-3xl border border-slate-200 bg-linear-to-br from-slate-50 via-white to-cyan-50 p-6 dark:border-slate-700 dark:from-slate-800 dark:via-slate-800 dark:to-slate-700"
            >
              <h3 className="text-lg font-semibold text-slate-950 dark:text-slate-100">
                {benefit.title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                {benefit.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
