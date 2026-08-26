type AboutWhatIsProps = {
  smartbinImage: string;
};

export default function AboutWhatIs({ smartbinImage }: AboutWhatIsProps) {
  return (
    <section className="pb-16 pt-16">
      <div className="grid items-center gap-8 rounded-[2rem] border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-cyan-50 p-6 text-slate-900 shadow-lg shadow-slate-200/60 sm:p-8 lg:grid-cols-[0.95fr_1.05fr] lg:p-10 dark:border-slate-700 dark:from-slate-900 dark:via-slate-800 dark:to-slate-700 dark:text-slate-100 dark:shadow-slate-950/40">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600 dark:text-blue-400">
            What is Smart Bin?
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl dark:text-slate-100">
            Designed to make waste operations visible, efficient, and easier to
            manage
          </h2>
          <p className="mt-5 text-base leading-7 text-slate-600 dark:text-slate-300">
            Smart Bin combines connected sensors, communication networks, and
            digital platforms so operators can see what is happening in real
            time and act with confidence.
          </p>
          <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">
            The result is a more reliable service experience, better planning,
            and cleaner public spaces for cities and communities.
          </p>
        </div>

        <div className="flex min-h-[320px] items-center justify-center overflow-hidden rounded-[1.75rem] border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-cyan-50 p-3 dark:border-slate-700 dark:from-slate-800 dark:via-slate-800 dark:to-slate-700">
          <img
            src={smartbinImage}
            alt="Smart Bin system"
            className="h-auto max-h-[520px] w-full rounded-[1.25rem] object-contain ring-1 ring-slate-200/80 dark:ring-slate-700"
          />
        </div>
      </div>
    </section>
  );
}
