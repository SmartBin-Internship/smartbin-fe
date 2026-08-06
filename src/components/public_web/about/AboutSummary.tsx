type AboutSummaryProps = {
  visionText: string;
  missionText: string;
};

export default function AboutSummary({ visionText, missionText }: AboutSummaryProps) {
  return (
    <section className="pb-16">
      <div className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-4xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/60 sm:p-8 dark:border-slate-700 dark:bg-slate-900 dark:shadow-slate-950/40">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600 dark:text-blue-400">Vision</p>
          <p className="mt-4 text-lg leading-8 text-slate-700 dark:text-slate-300">{visionText}</p>
        </article>

        <article className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/60 sm:p-8 dark:border-slate-700 dark:bg-slate-900 dark:shadow-slate-950/40">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600 dark:text-blue-400">Mission</p>
          <p className="mt-4 text-lg leading-8 text-slate-700 dark:text-slate-300">{missionText}</p>
        </article>
      </div>
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
        Vision and mission content can be adjusted through the CMS as business messaging evolves.
      </p>
    </section>
  );
}
