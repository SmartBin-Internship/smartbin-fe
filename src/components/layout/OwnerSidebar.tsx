import React from "react";
import {
  LayoutDashboard,
  Trash2,
  MapPin,
  Bell,
  Settings,
  LogOut,
  X,
  Users,
  Wrench,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { authService } from "../../services/auth.service";
import logoImg from "../../assets/saat.jpg";

interface OwnerSidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const navItems = [
  { key: "dashboard", icon: LayoutDashboard, path: "/owner/dashboard" },
  { key: "myBins", icon: Trash2, path: "/owner/bins" },
  { key: "map", icon: MapPin, path: "/owner/map" },
  { key: "alerts", icon: Bell, path: "/owner/alerts" },
  { key: "collector", icon: Users, path: "/owner/collectors" },
  { key: "maintenance", icon: Wrench, path: "/owner/maintenance" },
  { key: "settings", icon: Settings, path: "/owner/settings" },
] as const;

export const OwnerSidebar: React.FC<OwnerSidebarProps> = ({
  sidebarOpen,
  setSidebarOpen,
}) => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleLogout = () => {
    authService.logout();
    navigate("/login", { replace: true });
  };

  return (
    <>
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            className="fixed inset-0 z-[1100] bg-black/50 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      <aside
        className={`fixed inset-y-0 left-0 z-[1200] flex w-72 flex-col justify-between border-r border-slate-200 bg-white p-5 transition-transform duration-300 ease-out dark:border-slate-700 dark:bg-[#111827] lg:static lg:z-auto lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          <div className="mb-8 flex items-center justify-between px-2 pt-1">
            <div className="flex items-center gap-3.5">
              {/* Stopgap fix: rounded-full + object-cover crops out the JPG's
                  baked-in white square corners, which showed up against the
                  dark sidebar background. This only hides the corners — if
                  there's visible white padding *inside* the circle around the
                  icon itself, the real fix is swapping in a transparent-
                  background PNG/SVG version of the logo asset. */}
              <img
                src={logoImg}
                alt="SAAT"
                className="h-11 w-11 rounded-full object-cover"
              />
              <div>
                <h1 className="m-0 text-xl font-bold text-emerald-700 dark:text-emerald-500">
                  SmartBin
                </h1>
                <p className="m-0 text-sm font-medium text-slate-500 dark:text-slate-400">
                  {t("nav.ownerPortal")}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="cursor-pointer border-none bg-transparent text-slate-500 transition hover:text-slate-800 dark:text-slate-400 dark:hover:text-white lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3.5 rounded-xl px-4 py-3 text-left text-sm font-semibold transition duration-150 ${
                      isActive
                        ? "bg-emerald-700 text-white shadow-md shadow-emerald-700/20 dark:bg-emerald-600"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700/70 dark:hover:text-white"
                    }`
                  }
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  {t(`nav.${item.key}`)}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex cursor-pointer items-center gap-3.5 rounded-xl border-none bg-transparent px-4 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-900/20"
        >
          <LogOut className="h-5 w-5" />
          {t("nav.logout")}
        </button>
      </aside>
    </>
  );
};
