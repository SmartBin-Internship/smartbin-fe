export default function ContactHero() {
  return (
    <section className="pb-16">
      <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-gradient-to-br from-sky-50 via-white to-cyan-50 p-8 text-slate-900 shadow-[0_25px_80px_-35px_rgba(2,132,199,0.35)] sm:p-10 lg:p-12 dark:border-slate-700 dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 dark:text-slate-100 dark:shadow-slate-900/20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.25),_transparent_38%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.22),_transparent_30%)]" />
        <div className="relative">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600 dark:text-cyan-300">Contact Us</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl dark:text-white">Get in Touch</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg dark:text-slate-300">
            Have questions about Smart Bin solutions? We're here to help. Contact our team for product inquiries, support, or partnership opportunities.
          </p>
        </div>
      </div>
    </section>
  );
}
