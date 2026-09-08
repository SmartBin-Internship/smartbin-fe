import { ArrowRight, Gauge, Leaf, ShieldCheck, Smartphone } from "lucide-react";
import { Link as RouterLink } from "react-router-dom";
import { useTheme } from "../../../contexts/themeContext";

const highlights = [
  {
    icon: ShieldCheck,
    title: "Reliable monitoring",
    description:
      "Track bin status continuously and detect issues before they become service disruptions.",
  },
  {
    icon: Gauge,
    title: "Faster operations",
    description:
      "Optimize collection routes with clear fill-level data and real-time system insights.",
  },
  {
    icon: Smartphone,
    title: "Mobile-ready access",
    description:
      "Monitor every station and alert from any device, keeping your team connected on the move.",
  },
  {
    icon: Leaf,
    title: "Greener impact",
    description:
      "Improve sustainability with smarter scheduling, reduced overflow, and cleaner neighborhoods.",
  },
];

type HomeOverviewProps = {
  heading?: string;
  body?: string;
};

const DEFAULT_HEADING =
  "A connected ecosystem for cleaner, smarter communities";
const DEFAULT_BODY =
  "SmartBin brings together live sensor data, intelligent alerts, and actionable reporting so cities and teams can manage waste with confidence.";

export default function HomeOverview({
  heading = DEFAULT_HEADING,
  body = DEFAULT_BODY,
}: HomeOverviewProps) {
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
            Why SmartBin
          </p>
          <h2
            className={`mt-3 text-3xl font-bold tracking-tight sm:text-4xl ${isDark ? "text-slate-100" : "text-slate-950"}`}
          >
            {heading}
          </h2>
          <p
            className={`mt-4 max-w-2xl text-base leading-7 sm:text-lg ${isDark ? "text-slate-400" : "text-slate-600"}`}
          >
            {body}
          </p>
          <RouterLink
            to="/about"
            className={`mt-6 inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white transition ${isDark ? "bg-slate-700 hover:bg-slate-600" : "bg-slate-950 hover:bg-slate-800"}`}
          >
            Learn more <ArrowRight size={16} />
          </RouterLink>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {highlights.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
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
                {title}
              </h3>
              <p
                className={`mt-2 text-sm leading-6 ${isDark ? "text-slate-400" : "text-slate-600"}`}
              >
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
