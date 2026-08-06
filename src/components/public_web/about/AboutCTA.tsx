export default function AboutCTA() {
  return (
    <section className="pb-4">
      <div className="rounded-4xl border border-slate-200 bg-linear-to-br from-white via-slate-50 to-cyan-50 p-6 text-center shadow-lg shadow-slate-200/60 sm:p-8 lg:p-10 dark:border-slate-700 dark:from-slate-900 dark:via-slate-800 dark:to-slate-700 dark:shadow-slate-950/40">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600 dark:text-blue-400">Sustainability</p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-slate-100">
          Technology for a more sustainable future
        </h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl bg-slate-50 p-6 ring-1 ring-slate-100 dark:bg-slate-800 dark:ring-slate-700">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              <span className="text-xl">♻️</span>
            </div>
            <p className="mt-3 font-semibold text-slate-900 dark:text-slate-100">Cleaner cities</p>
          </div>
          <div className="rounded-3xl bg-slate-50 p-6 ring-1 ring-slate-100 dark:bg-slate-800 dark:ring-slate-700">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
              <span className="text-xl">♻️</span>
            </div>
            <p className="mt-3 font-semibold text-slate-900 dark:text-slate-100">Smarter collection</p>
          </div>
          <div className="rounded-3xl bg-slate-50 p-6 ring-1 ring-slate-100 dark:bg-slate-800 dark:ring-slate-700">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300">
              <span className="text-xl">♻️</span>
            </div>
            <p className="mt-3 font-semibold text-slate-900 dark:text-slate-100">Better decisions</p>
          </div>
        </div>
        <p className="mx-auto mt-6 max-w-3xl text-base leading-7 text-slate-600 dark:text-slate-300">
          Smart Bin supports cleaner public spaces, more efficient resource usage, data-driven environmental management, and long-term smart city development.
        </p>
      </div>
    </section>
  );
}
