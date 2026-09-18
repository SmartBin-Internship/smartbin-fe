import {
  ArrowRight,
  BatteryCharging,
  Radio,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Link as RouterLink } from "react-router-dom";
import { useTheme } from "../../../contexts/themeContext";
import { useAsync } from "../../../hooks/useAsync";
import { cmsService } from "../../../services/cms.service";
import ProductCard from "../products/ProductCard";

const fallbackArrivals = [
  {
    icon: Radio,
    title: "AI Sensor Kit",
    description:
      "Next-gen fill-level sensing with instant alerts and long battery life.",
  },
  {
    icon: BatteryCharging,
    title: "Solar Smart Unit",
    description:
      "Low-power bin hardware designed for continuous operation with clean energy.",
  },
  {
    icon: Trash2,
    title: "Compact Collection Bin",
    description:
      "A modern design that supports urban spaces while maximizing capacity.",
  },
];

export default function NewArrival() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const { data } = useAsync(
    (signal) => cmsService.getProducts({ sort: "newest" }, signal),
    [],
  );
  const products = (data ?? []).slice(0, 3);

  return (
    <section
      className={`mt-10 rounded-[2rem] px-6 py-10 sm:px-8 lg:px-12 ${isDark ? "border-slate-700/80 bg-slate-950 shadow-none" : "border-slate-200/80 bg-white shadow-sm"}`}
    >
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${isDark ? "bg-slate-800/70 text-slate-100" : "bg-blue-600/10 text-blue-700"}`}
          >
            <Sparkles size={16} /> New arrivals
          </div>
          <h2
            className={`mt-4 text-3xl font-bold tracking-tight sm:text-4xl ${isDark ? "text-slate-100" : "text-slate-950"}`}
          >
            Fresh smart waste solutions for modern cities
          </h2>
          <p
            className={`mt-4 text-lg leading-8 ${isDark ? "text-slate-400" : "text-slate-600"}`}
          >
            Explore the latest smart bin innovations built to improve
            monitoring, reduce overflow, and support cleaner neighborhoods.
          </p>
        </div>

        <RouterLink
          to="/products"
          className={`inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white transition ${isDark ? "bg-slate-700 hover:bg-slate-600" : "bg-slate-950 hover:bg-slate-800"}`}
        >
          View products <ArrowRight size={16} />
        </RouterLink>
      </div>

      {products.length > 0 ? (
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {fallbackArrivals.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className={`feature-card rounded-2xl p-6 ${isDark ? "border-slate-700/80 bg-slate-900" : "border-slate-200/70 bg-white"}`}
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl ${isDark ? "bg-slate-800 text-blue-300" : "bg-blue-50 text-blue-600"}`}
              >
                <Icon size={22} />
              </div>
              <h3
                className={`mt-4 text-xl font-semibold ${isDark ? "text-slate-100" : "text-slate-900"}`}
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
      )}
    </section>
  );
}
