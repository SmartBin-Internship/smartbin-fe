import { ArrowRight, Gauge, Leaf, ShieldCheck, Smartphone } from "lucide-react";
import { Link as RouterLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useTheme } from "../../../contexts/themeContext";

const highlights = [
  { icon: ShieldCheck, key: "reliable" },
  { icon: Gauge, key: "faster" },
  { icon: Smartphone, key: "mobile" },
  { icon: Leaf, key: "greener" },
];

type HomeOverviewProps = {
  heading?: string;
  body?: string;
};

export default function HomeOverview({ heading, body }: HomeOverviewProps) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <section
      className={`mt-10 rounded-[2rem] px-6 py-10 sm:px-8 lg:px-12 ${isDark ? "border-slate-700/80 bg-slate-950 shadow-none" : "border-slate-200/80 bg-white shadow-sm"}`}
    >
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p
            className={`text-sm font-semibold uppercase tracking-[0.3em] ${isDark ? "text-blue-300" : "text-blue-600"}`}
          >
            {t("public.home.overview.eyebrow")}
          </p>
          <h2
            className={`mt-3 text-3xl font-bold tracking-tight sm:text-4xl ${isDark ? "text-slate-100" : "text-slate-950"}`}
          >
            {heading ?? t("public.home.overview.heading")}
          </h2>
          <p
            className={`mt-4 max-w-2xl text-base leading-7 sm:text-lg ${isDark ? "text-slate-400" : "text-slate-600"}`}
          >
            {body ?? t("public.home.overview.body")}
          </p>
          <RouterLink
            to="/about"
            className={`mt-6 inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white transition ${isDark ? "bg-slate-700 hover:bg-slate-600" : "bg-slate-950 hover:bg-slate-800"}`}
          >
            {t("public.home.overview.learnMore")} <ArrowRight size={16} />
          </RouterLink>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {highlights.map(({ icon: Icon, key }) => (
            <div
              key={key}
              className={`feature-card rounded-2xl p-5 ${isDark ? "border-slate-700/80 bg-slate-900" : "border-slate-200/70 bg-white"}`}
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${isDark ? "bg-blue-900/20 text-blue-300" : "bg-blue-50 text-blue-600"}`}
              >
                <Icon size={20} />
              </div>
              <h3
                className={`mt-4 text-lg font-semibold ${isDark ? "text-slate-100" : "text-slate-950"}`}
              >
                {t(`public.home.overview.highlights.${key}.title`)}
              </h3>
              <p
                className={`mt-2 text-sm leading-6 ${isDark ? "text-slate-400" : "text-slate-600"}`}
              >
                {t(`public.home.overview.highlights.${key}.description`)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
