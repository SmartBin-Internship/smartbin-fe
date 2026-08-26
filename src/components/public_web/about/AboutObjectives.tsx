type Objective = {
  title: string;
  description: string;
};

const objectives: Objective[] = [
  {
    title: "Improve waste monitoring",
    description: "Provide better visibility into Smart Bin conditions.",
  },
  {
    title: "Improve collection efficiency",
    description: "Support more informed waste collection decisions.",
  },
  {
    title: "Reduce overflow",
    description: "Help identify bins that require attention.",
  },
  {
    title: "Support smart cities",
    description: "Connect waste management with modern digital infrastructure.",
  },
  {
    title: "Support sustainability",
    description:
      "Encourage more efficient and environmentally responsible waste management.",
  },
];

export default function AboutObjectives() {
  return (
    <section className="pb-16">
      <div className="rounded-4xl border border-slate-200 bg-linear-to-br from-white via-slate-50 to-cyan-50 p-6 shadow-lg shadow-slate-200/60 sm:p-8 lg:p-10 dark:border-slate-700 dark:from-slate-900 dark:via-slate-800 dark:to-slate-700 dark:shadow-slate-950/40">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600 dark:text-blue-400">
          Our objectives
        </p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-slate-100">
          Focused goals for smarter waste operations
        </h2>

        <div className="mt-8 space-y-4">
          {objectives.map((objective, index) => (
            <div
              key={objective.title}
              className="rounded-[1.25rem] bg-gradient-to-br from-slate-50 via-white to-cyan-50 px-5 py-5 ring-1 ring-slate-100 dark:from-slate-800 dark:via-slate-800 dark:to-slate-700 dark:ring-slate-700"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-blue-600 dark:text-blue-400">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-2 text-xl font-semibold text-slate-950 dark:text-slate-100">
                {objective.title}
              </h3>
              <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                {objective.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
