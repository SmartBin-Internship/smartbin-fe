import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

type AboutHeroProps = {
  bannerImage: string;
  heading?: string;
  body?: string;
};

const DEFAULT_HEADING =
  "Building smarter and cleaner cities with connected waste intelligence";
const DEFAULT_BODY =
  "SmartBin brings sensors, live data, and actionable insights together so teams can monitor waste more effectively and respond faster.";

export default function AboutHero({
  bannerImage,
  heading = DEFAULT_HEADING,
  body = DEFAULT_BODY,
}: AboutHeroProps) {
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-slate-200/80 bg-gradient-to-br from-sky-50 via-white to-cyan-50 p-8 text-slate-900 shadow-[0_25px_80px_-35px_rgba(2,132,199,0.35)] sm:p-10 lg:p-12 dark:border-slate-700 dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 dark:text-slate-100 dark:shadow-slate-900/20">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.25),_transparent_38%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.22),_transparent_30%)]" />
      <div className="relative grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white/70 px-3 py-1 text-sm font-semibold text-slate-800 backdrop-blur dark:border-white/15 dark:bg-white/10 dark:text-slate-100">
            <Sparkles size={16} /> Smart city innovation
          </div>
          <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {heading}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-8 text-slate-600 sm:text-lg dark:text-slate-300">
            {body}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-full bg-cyan-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-cyan-500 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
            >
              Explore our solutions <ArrowRight size={16} />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center rounded-full border border-slate-300 bg-white/80 px-6 py-3 text-sm font-semibold text-slate-800 transition hover:bg-white/90 dark:border-white/20 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
            >
              Talk to the team
            </Link>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              { value: "24/7", label: "monitoring" },
              { value: "98%", label: "visibility" },
              { value: "4.9/5", label: "experience" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200 bg-white/70 p-4 backdrop-blur dark:border-white/10 dark:bg-white/10"
              >
                <p className="text-2xl font-semibold text-slate-900 dark:text-white">
                  {item.value}
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="absolute inset-0 rounded-[2rem] bg-cyan-400/20 blur-3xl" />
          <div className="relative overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white/90 p-3 shadow-2xl shadow-slate-950/20 backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/80">
            <img
              src={bannerImage}
              alt="Smart city and Smart Bin technology"
              className="h-[420px] w-full rounded-[1.25rem] object-cover ring-1 ring-slate-200/80 dark:ring-slate-700"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
