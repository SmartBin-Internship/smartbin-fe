import React, { useState } from "react";
import {
  LayoutDashboard,
  Trash2,
  MapPin,
  Bell,
  Settings,
  LogOut,
  UserRound,
  ChevronDown,
  X,
  Users,
  Wrench,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { authService } from "../../services/auth.service";
import { useUser } from "../../contexts/UserContext";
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

function resolveAvatarUrl(avatar: string | null | undefined): string | null {
  if (!avatar?.trim()) return null;
  let value = avatar.trim();

  if (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("blob:")
  ) {
    return value;
  }

  // Fix rare bad paths like "g/uploads/..."
  value = value.replace(/^g\/uploads\//i, "/uploads/");
  if (!value.startsWith("/")) value = `/${value}`;

  const apiBase = (import.meta.env.VITE_API_URL || "http://localhost:3000")
    .replace(/\/$/, "")
    .replace(/\/api$/i, "");

  return `${apiBase}${value}`;
}

export const OwnerSidebar: React.FC<OwnerSidebarProps> = ({
  sidebarOpen,
  setSidebarOpen,
}) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useUser();
  const avatarSrc = resolveAvatarUrl(user?.avatar_url);
  const [profileOpen, setProfileOpen] = useState(false);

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

        <div className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((open) => !open)}
            aria-expanded={profileOpen}
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl border-none bg-transparent px-3 py-2.5 text-left transition hover:bg-slate-100 dark:hover:bg-slate-700/70"
            title="Profile actions"
          >
            {avatarSrc ? (
              <img
                key={avatarSrc}
                src={avatarSrc}
                alt=""
                className="h-12 w-12 shrink-0 rounded-full border border-slate-200 object-cover dark:border-slate-600"
              />
            ) : (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-200 text-lg font-extrabold uppercase text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                {(user?.name || "User").trim().charAt(0)}
              </div>
            )}
            <div className="min-w-0 text-left">
              <p className="m-0 truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                {user?.name || "User"}
              </p>
              <p className="m-0 truncate text-xs font-medium capitalize text-slate-500 dark:text-slate-400">
                {user?.role || "Role"}
              </p>
            </div>
            <ChevronDown
              className={`ml-auto h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                profileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {profileOpen && (
            <div className="absolute bottom-full left-0 right-0 mb-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-[#1E293B]">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  setSidebarOpen(false);
                  navigate("/owner/settings");
                }}
                className="flex w-full cursor-pointer items-center gap-3 rounded-lg border-none bg-transparent px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <UserRound className="h-5 w-5" />
                View profile
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full cursor-pointer items-center gap-3 rounded-lg border-none bg-transparent px-3 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-900/20"
              >
                <LogOut className="h-5 w-5" />
                {t("nav.logout")}
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
