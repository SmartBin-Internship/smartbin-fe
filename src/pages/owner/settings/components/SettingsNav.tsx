import React from "react";
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Bell, Lock, UserRound } from "lucide-react";

const items = [
  {
    key: "profile",
    to: "/owner/settings/profile",
    icon: UserRound,
    labelKey: "settings.nav.profile",
    defaultLabel: "Profile",
    descKey: "settings.nav.profileDesc",
    defaultDesc: "Photo, name, contact",
  },
  {
    key: "notifications",
    to: "/owner/settings/notifications",
    icon: Bell,
    labelKey: "settings.nav.notifications",
    defaultLabel: "Notifications",
    descKey: "settings.nav.notificationsDesc",
    defaultDesc: "Alerts & refresh",
  },
  {
    key: "security",
    to: "/owner/settings/security",
    icon: Lock,
    labelKey: "settings.nav.security",
    defaultLabel: "Security",
    descKey: "settings.nav.securityDesc",
    defaultDesc: "Password & sessions",
  },
] as const;

export const SettingsNav: React.FC = () => {
  const { t } = useTranslation();

  return (
    <nav className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-[#1E293B] lg:sticky lg:top-4">
      <ul className="m-0 list-none divide-y divide-slate-100 p-0 dark:divide-slate-700/60">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.key}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `flex items-start gap-3 px-4 py-3.5 text-left transition ${
                    isActive
                      ? "bg-emerald-50 dark:bg-emerald-950/30"
                      : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        isActive
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block truncate text-sm font-semibold ${
                          isActive
                            ? "text-emerald-800 dark:text-emerald-300"
                            : "text-slate-800 dark:text-slate-100"
                        }`}
                      >
                        {t(item.labelKey, { defaultValue: item.defaultLabel })}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {t(item.descKey, { defaultValue: item.defaultDesc })}
                      </span>
                    </span>
                  </>
                )}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
