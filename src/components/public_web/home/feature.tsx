import { Radio, BarChart3, MapPin, Bell, Leaf, Clock } from "lucide-react";
import { useTheme } from "../../../contexts/themeContext";

const features = [
  {
    icon: Radio,
    title: "Real-Time Monitoring",
    description:
      "SmartBin provides real-time monitoring of waste levels, enabling efficient collection and management.",
  },
  {
    icon: BarChart3,
    title: "Data Analytics",
    description:
      "Leverage data-driven insights to optimize waste collection routes and improve operational efficiency.",
  },
  {
    icon: MapPin,
    title: "Live Map Tracking",
    description:
      "View every bin's location and fill status on an interactive map for smarter route planning.",
  },
  {
    icon: Bell,
    title: "Smart Alerts",
    description:
      "Get automatic notifications when bins approach capacity, so nothing overflows unnoticed.",
  },
  {
    icon: Leaf,
    title: "Sustainable Design",
    description:
      "Solar-powered units and low-energy sensors reduce environmental impact and maintenance costs.",
  },
  {
    icon: Clock,
    title: "24/7 Uptime",
    description:
      "Continuous connectivity keeps your waste management data live and accessible around the clock.",
  },
];

export function Feature() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div
      className={`mt-10 rounded-[2rem] py-12 ${isDark ? "border-slate-700/80 bg-slate-950 shadow-none" : "border-slate-200/80 bg-white shadow-sm"}`}
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="sm:text-center">
          <h2
            className={`text-4xl font-bold tracking-tight ${isDark ? "text-primary-400" : "text-primary-600"}`}
          >
            Our Features
          </h2>
          <p
            className={`mt-2 text-3xl font-bold tracking-tight sm:text-4xl ${isDark ? "text-slate-100" : "text-gray-900"}`}
          >
            SmartBin: Revolutionizing Waste Management
          </p>
          <p
            className={`mx-auto mt-6 max-w-2xl text-lg leading-8 ${isDark ? "text-slate-400" : "text-gray-600"}`}
          >
            Discover the innovative features of SmartBin that are transforming
            waste management practices.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 mt-10">
          {features.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className={`feature-card rounded-2xl p-6 shadow-sm transition hover:shadow-md ${isDark ? "border-slate-700 bg-slate-900" : "border-slate-200 bg-slate-50"}`}
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${isDark ? "bg-primary-900/20 text-primary-300" : "bg-primary-50 text-primary-600"}`}
              >
                <Icon size={22} />
              </div>
              <h3
                className={`mt-4 text-xl font-semibold ${isDark ? "text-slate-100" : "text-gray-900"}`}
              >
                {title}
              </h3>
              <p
                className={`${isDark ? "mt-2 text-slate-400" : "mt-2 text-gray-600"}`}
              >
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
