import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Search,
  User,
  Bell,
  Menu,
  Sun,
  Moon,
  MapPin,
  LayoutDashboard,
  Trash2,
  BellRing,
  Settings,
  Wrench,
  Users,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useUser } from "../../contexts/UserContext";
import { binService } from "../../services/bin.service";
import { alertService } from "../../services/alert.service";
import type { BinCard } from "../../types/bin";
import type { Alert } from "../../types/alert";
import { LanguageSwitcher } from "../common/LanguageSwitcher";
import {
  getNotificationPrefs,
  isAlertTypeEnabled,
  cleanAlertMessage,
  extractQuotedBinName,
} from "../../utils/ownerPrefs";

interface OwnerNavbarProps {
  darkMode: boolean;
  toggleDarkMode: () => void;
  setSidebarOpen: (open: boolean) => void;
}

const MAX_RECENT = 4;
const MAX_NOTIF = 12;

function loadSeenAlertIds(userId?: string | null): Set<string> {
  const key = userId
    ? `smartbin_seen_alerts_${userId}`
    : "smartbin_seen_alerts_guest";
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as string[];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function dismissedNotifKey(userId?: string | null) {
  return userId
    ? `smartbin_dismissed_notif_${userId}`
    : "smartbin_dismissed_notif_guest";
}

function loadDismissedNotifIds(userId?: string | null): Set<string> {
  try {
    const raw = localStorage.getItem(dismissedNotifKey(userId));
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as string[];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function saveDismissedNotifIds(
  userId: string | null | undefined,
  ids: Set<string>,
) {
  try {
    localStorage.setItem(dismissedNotifKey(userId), JSON.stringify([...ids]));
  } catch {
    // ignore
  }
}

function resolveAvatarUrl(avatar: string | null | undefined): string | null {
  if (!avatar) return null;
  if (avatar.startsWith("http://") || avatar.startsWith("https://")) {
    return avatar;
  }
  const apiBase = (
    import.meta.env.VITE_API_URL || "http://localhost:3000"
  ).replace(/\/$/, "");
  return `${apiBase}${avatar.startsWith("/") ? avatar : `/${avatar}`}`;
}

const navSearchItems = [
  {
    key: "dashboard",
    path: "/owner/dashboard",
    icon: LayoutDashboard,
    keywords: ["dashboard", "overview", "home", "ផ្ទាំង", "仪表板"],
  },
  {
    key: "myBins",
    path: "/owner/bins",
    icon: Trash2,
    keywords: ["bins", "my bins", "bin list", "ធុង", "垃圾桶"],
  },
  {
    key: "map",
    path: "/owner/map",
    icon: MapPin,
    keywords: ["map", "location", "gps", "ផែនទី", "地图"],
  },
  {
    key: "alerts",
    path: "/owner/alerts",
    icon: BellRing,
    keywords: ["alerts", "notifications", "warning", "ជូនដំណឹង", "警报"],
  },
  {
    key: "collector",
    path: "/owner/collectors",
    icon: Users,
    keywords: ["collector", "collectors", "collection", "អ្នកប្រមូល", "收集者"],
  },
  {
    key: "maintenance",
    path: "/owner/maintenance",
    icon: Wrench,
    keywords: ["maintenance", "repair", "fix", "ជួសជុល", "维修"],
  },
  {
    key: "settings",
    path: "/owner/settings",
    icon: Settings,
    keywords: ["settings", "profile", "account", "password", "កំណត់", "设置"],
  },
] as const;

const getAlertLabel = (type: string) => {
  switch (type) {
    case "bin_full":
      return "Full";
    case "bin_warning":
      return "Warning";
    case "bin_offline":
      return "Offline";
    case "battery_low":
      return "Battery Low";
    case "sensor_fault":
      return "Sensor Fault";
    case "damage_reported":
      return "Damage";
    case "bin_collected":
      return "Collected";
    case "maintenance_updated":
    case "maintenance_requested":
      return "Maintenance";
    default:
      return "Alert";
  }
};

const getAlertBadgeClass = (type: string) => {
  switch (type) {
    case "bin_full":
      return "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300";
    case "bin_warning":
      return "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300";
    case "bin_offline":
      return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
    case "battery_low":
      return "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300";
    case "sensor_fault":
    case "damage_reported":
      return "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300";
    case "bin_collected":
      return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300";
    case "maintenance_updated":
    case "maintenance_requested":
      return "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300";
    default:
      return "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300";
  }
};

const getStripClass = (type: string) => {
  switch (type) {
    case "bin_full":
    case "sensor_fault":
    case "damage_reported":
      return "bg-rose-500";
    case "bin_warning":
      return "bg-amber-500";
    case "battery_low":
      return "bg-orange-500";
    case "bin_offline":
      return "bg-slate-400";
    case "bin_collected":
      return "bg-emerald-500";
    default:
      return "bg-blue-500";
  }
};

export const OwnerNavbar: React.FC<OwnerNavbarProps> = ({
  darkMode,
  toggleDarkMode,
  setSidebarOpen,
}) => {
  const navigate = useNavigate();
  const { user } = useUser();
  const { t } = useTranslation();

  const [query, setQuery] = useState("");
  const [bins, setBins] = useState<BinCard[]>([]);
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifAlerts, setNotifAlerts] = useState<Alert[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [seenTick, setSeenTick] = useState(0);

  const wrapRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const cachedUnresolvedRef = useRef<Alert[]>([]);
  const seenIdsRef = useRef<Set<string>>(loadSeenAlertIds(user?.id));
  const dismissedNotifRef = useRef<Set<string>>(
    loadDismissedNotifIds(user?.id),
  );

  const recentKey = user?.id
    ? `smartbin_recent_searches_${user.id}`
    : "smartbin_recent_searches_guest";

  const avatarSrc = resolveAvatarUrl(user?.avatar_url);

  const newAlerts = useMemo(
    () => notifAlerts.filter((a) => !seenIdsRef.current.has(a.id)),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional: ref + tick
    [notifAlerts, seenTick],
  );
  const earlierAlerts = useMemo(
    () => notifAlerts.filter((a) => seenIdsRef.current.has(a.id)),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional: ref + tick
    [notifAlerts, seenTick],
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem(recentKey);
      setRecent(saved ? JSON.parse(saved) : []);
    } catch {
      setRecent([]);
    }
  }, [recentKey]);

  useEffect(() => {
    binService
      .getCards()
      .then(setBins)
      .catch(() => setBins([]));
  }, []);

  useEffect(() => {
    let cancelled = false;
    let inFlight = false;
    let pending = false;

    const applyFilter = (list: Alert[]) => {
      const prefs = getNotificationPrefs(user?.id);
      const filtered = list
        .filter((a) => isAlertTypeEnabled(a.type, prefs))
        .filter((a) => !dismissedNotifRef.current.has(a.id));
      const sorted = [...filtered].sort(
        (a, b) =>
          new Date(b.triggeredAt).getTime() - new Date(a.triggeredAt).getTime(),
      );
      const unseen = sorted.filter((a) => !seenIdsRef.current.has(a.id));
      setUnreadCount(unseen.length);
      setNotifAlerts(sorted.slice(0, MAX_NOTIF));
    };

    const fetchUnread = async () => {
      if (inFlight) {
        pending = true;
        return;
      }
      inFlight = true;
      try {
        do {
          pending = false;
          const unresolved = await Promise.race([
            alertService.getUnresolved(),
            new Promise<never>((_, reject) =>
              setTimeout(() => reject(new Error("alerts poll timeout")), 15000),
            ),
          ]);
          if (cancelled) return;
          cachedUnresolvedRef.current = unresolved;
          applyFilter(unresolved);
        } while (pending && !cancelled);
      } catch (err) {
        console.warn("Failed to load alerts for navbar", err);
      } finally {
        inFlight = false;
        if (pending && !cancelled) {
          pending = false;
          void fetchUnread();
        }
      }
    };

    seenIdsRef.current = loadSeenAlertIds(user?.id);
    dismissedNotifRef.current = loadDismissedNotifIds(user?.id);

    void fetchUnread();
    const interval = setInterval(() => void fetchUnread(), 60_000);

    const onAlertsUpdated = () => void fetchUnread();
    const onPrefsUpdated = () => {
      applyFilter(cachedUnresolvedRef.current);
      void fetchUnread();
    };
    const onSeenUpdated = () => {
      seenIdsRef.current = loadSeenAlertIds(user?.id);
      applyFilter(cachedUnresolvedRef.current);
      setSeenTick((n) => n + 1);
    };

    window.addEventListener("alerts-updated", onAlertsUpdated);
    window.addEventListener("owner-prefs-updated", onPrefsUpdated);
    window.addEventListener("alerts-seen-updated", onSeenUpdated);

    return () => {
      cancelled = true;
      clearInterval(interval);
      window.removeEventListener("alerts-updated", onAlertsUpdated);
      window.removeEventListener("owner-prefs-updated", onPrefsUpdated);
      window.removeEventListener("alerts-seen-updated", onSeenUpdated);
    };
  }, [user?.id]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const saveRecent = (term: string) => {
    const value = term.trim();
    if (!value) return;
    setRecent((prev) => {
      const next = [
        value,
        ...prev.filter((r) => r.toLowerCase() !== value.toLowerCase()),
      ].slice(0, MAX_RECENT);
      localStorage.setItem(recentKey, JSON.stringify(next));
      return next;
    });
  };

  const q = query.trim().toLowerCase();
  const matchedNav =
    q.length === 0
      ? []
      : navSearchItems.filter((item) => {
          const label = t(`nav.${item.key}`).toLowerCase();
          return (
            label.includes(q) ||
            item.keywords.some((k) => k.toLowerCase().includes(q))
          );
        });
  const matchedBins =
    q.length === 0
      ? []
      : bins.filter(
          (b) =>
            b.name.toLowerCase().includes(q) ||
            b.location.toLowerCase().includes(q),
        );
  const hasResults = matchedNav.length > 0 || matchedBins.length > 0;

  const go = (path: string, labelForRecent?: string) => {
    if (labelForRecent) saveRecent(labelForRecent);
    else if (query.trim()) saveRecent(query);
    setQuery("");
    setOpen(false);
    navigate(path);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (matchedBins.length === 1 && matchedNav.length === 0) {
      go(`/owner/bins/${matchedBins[0].id}`, matchedBins[0].name);
      return;
    }
    if (matchedNav.length === 1 && matchedBins.length === 0) {
      go(matchedNav[0].path, t(`nav.${matchedNav[0].key}`));
      return;
    }
    if (matchedBins.length > 0) {
      go(`/owner/bins?q=${encodeURIComponent(query.trim())}`, query.trim());
    }
  };

  const markAlertSeen = (alertId: string) => {
    try {
      const key = user?.id
        ? `smartbin_seen_alerts_${user.id}`
        : "smartbin_seen_alerts_guest";
      const raw = localStorage.getItem(key);
      const arr: string[] = raw ? JSON.parse(raw) : [];
      const set = new Set(Array.isArray(arr) ? arr : []);
      if (!set.has(alertId)) {
        set.add(alertId);
        localStorage.setItem(key, JSON.stringify([...set]));
        seenIdsRef.current = set;
        window.dispatchEvent(new Event("alerts-seen-updated"));
      }
    } catch {
      // ignore
    }
  };

  /** × hides from dropdown only (local). Does not resolve on server. */
  const clearNotifAlert = (alert: Alert, e: React.MouseEvent) => {
    e.stopPropagation();
    dismissedNotifRef.current.add(alert.id);
    saveDismissedNotifIds(user?.id, dismissedNotifRef.current);
    markAlertSeen(alert.id);

    const prefs = getNotificationPrefs(user?.id);
    const filtered = cachedUnresolvedRef.current
      .filter((a) => isAlertTypeEnabled(a.type, prefs))
      .filter((a) => !dismissedNotifRef.current.has(a.id));
    const sorted = [...filtered].sort(
      (a, b) =>
        new Date(b.triggeredAt).getTime() - new Date(a.triggeredAt).getTime(),
    );
    setUnreadCount(sorted.filter((a) => !seenIdsRef.current.has(a.id)).length);
    setNotifAlerts(sorted.slice(0, MAX_NOTIF));
    setSeenTick((n) => n + 1);
  };

  const renderNotifRow = (alert: Alert, isNew: boolean) => {
    const binName =
      alert.bin?.name?.trim() || extractQuotedBinName(alert.message) || null;
    const text = cleanAlertMessage(alert.message, binName);

    return (
      <div
        key={alert.id}
        className={`flex overflow-hidden rounded-xl border transition ${
          isNew
            ? "border-emerald-200/80 bg-emerald-50/40 dark:border-emerald-900/50 dark:bg-emerald-950/20"
            : "border-slate-200/80 bg-white dark:border-slate-600 dark:bg-slate-800/80"
        }`}
      >
        <div className={`w-1 shrink-0 ${getStripClass(alert.type)}`} />
        <button
          type="button"
          onClick={() => {
            markAlertSeen(alert.id);
            setNotifOpen(false);
            navigate("/owner/alerts");
          }}
          className="flex min-w-0 flex-1 cursor-pointer flex-col gap-0.5 border-none bg-transparent px-3 py-2.5 text-left"
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${getAlertBadgeClass(alert.type)}`}
            >
              {getAlertLabel(alert.type)}
            </span>
            <span className="shrink-0 text-[10px] tabular-nums text-slate-400">
              {new Date(alert.triggeredAt).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
          {binName && (
            <p className="m-0 truncate text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              {binName}
            </p>
          )}
          <p className="m-0 line-clamp-2 text-xs leading-snug text-slate-800 dark:text-slate-100">
            {text}
          </p>
        </button>
        <button
          type="button"
          title="Dismiss"
          aria-label="Dismiss"
          onClick={(e) => clearNotifAlert(alert, e)}
          className="mr-1.5 mt-1.5 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border-none bg-transparent text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/30"
        >
          ×
        </button>
      </div>
    );
  };

  return (
    <header className="flex h-[4.25rem] items-center justify-between border-b border-slate-200 bg-white px-4 transition-colors dark:border-slate-700 dark:bg-[#111827] sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          onClick={() => setSidebarOpen(true)}
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border-none bg-transparent text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
        >
          <Menu className="h-6 w-6" />
        </button>
        <h2 className="m-0 text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-xl">
          SmartBin
        </h2>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3.5 lg:gap-4">
        <div
          ref={wrapRef}
          className="relative hidden w-52 sm:block md:w-72 lg:w-80 xl:w-96"
        >
          <form onSubmit={onSubmit}>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              placeholder={t("common.search")}
              className="w-full rounded-full border border-slate-200 bg-slate-100 py-2.5 pl-11 pr-4 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:focus:bg-slate-800"
            />
          </form>

          {open && (
            <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-[#1E293B]">
              {q.length === 0 && recent.length > 0 && (
                <div className="p-2">
                  <p className="m-0 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                    {t("common.recent")}
                  </p>
                  {recent.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        setQuery(term);
                        setOpen(true);
                      }}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg border-none bg-transparent px-2.5 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <Search className="h-4 w-4 text-slate-400" />
                      {term}
                    </button>
                  ))}
                </div>
              )}

              {q.length > 0 && (
                <>
                  {!hasResults && (
                    <p className="m-0 px-3 py-4 text-sm text-slate-500">
                      {t("common.noResults", { query })}
                    </p>
                  )}
                  {matchedNav.length > 0 && (
                    <div className="p-2">
                      <p className="m-0 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                        {t("common.pages")}
                      </p>
                      {matchedNav.map((item) => {
                        const Icon = item.icon;
                        const label = t(`nav.${item.key}`);
                        return (
                          <button
                            key={item.path}
                            type="button"
                            onClick={() => go(item.path, label)}
                            className="flex w-full cursor-pointer items-center gap-3 rounded-lg border-none bg-transparent px-2.5 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            <Icon className="h-4 w-4 text-slate-400" />
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {matchedBins.length > 0 && (
                    <div className="border-t border-slate-100 p-2 dark:border-slate-700">
                      <p className="m-0 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                        {t("common.bins")}
                      </p>
                      {matchedBins.slice(0, 6).map((bin) => (
                        <button
                          key={bin.id}
                          type="button"
                          onClick={() => go(`/owner/bins/${bin.id}`, bin.name)}
                          className="flex w-full cursor-pointer flex-col rounded-lg border-none bg-transparent px-2.5 py-2.5 text-left hover:bg-slate-100 dark:hover:bg-slate-700"
                        >
                          <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                            {bin.name}
                          </span>
                          <span className="text-xs text-slate-500">
                            {bin.location}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        <LanguageSwitcher />

        <button
          onClick={toggleDarkMode}
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border-none bg-transparent text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          title={darkMode ? "Light Mode" : "Dark Mode"}
        >
          {darkMode ? (
            <Sun className="h-5 w-5" />
          ) : (
            <Moon className="h-5 w-5" />
          )}
        </button>

        <div className="flex items-center gap-2.5 border-l border-slate-200 pl-3 dark:border-slate-700 sm:gap-3.5 sm:pl-4">
          <div
            onClick={() => navigate("/owner/settings")}
            className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-slate-100 dark:hover:bg-slate-800/80"
            title="Go to Settings"
          >
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt="Avatar"
                className="h-10 w-10 shrink-0 rounded-full border border-slate-200 object-cover dark:border-slate-600"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                <User className="h-5 w-5" />
              </div>
            )}
            <div className="hidden max-w-[130px] text-left md:block lg:max-w-[180px]">
              <p className="m-0 truncate text-sm font-bold leading-tight text-slate-900 dark:text-slate-100">
                {user?.name || "User"}
              </p>
              <p className="m-0 mt-0.5 truncate text-xs font-medium capitalize leading-tight text-slate-500 dark:text-slate-400">
                {user?.role || "Role"}
              </p>
            </div>
          </div>

          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border-none bg-transparent text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              title="Alerts"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white dark:ring-[#111827]">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 max-h-[28rem] w-[22rem] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#1E293B]">
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-3.5 py-3 dark:border-slate-700 dark:bg-[#1E293B]">
                  <p className="m-0 text-sm font-bold text-slate-900 dark:text-slate-100">
                    Notifications
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      navigate("/owner/alerts");
                    }}
                    className="cursor-pointer border-none bg-transparent text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
                  >
                    View all
                  </button>
                </div>

                {notifAlerts.length === 0 ? (
                  <p className="m-0 px-3 py-8 text-center text-xs text-slate-500">
                    No notifications
                  </p>
                ) : (
                  <div className="flex flex-col gap-3 p-2.5">
                    {newAlerts.length > 0 && (
                      <div>
                        <p className="m-0 mb-1.5 px-1 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                          New
                        </p>
                        <div className="flex flex-col gap-1.5">
                          {newAlerts.map((a) => renderNotifRow(a, true))}
                        </div>
                      </div>
                    )}
                    {earlierAlerts.length > 0 && (
                      <div>
                        <p className="m-0 mb-1.5 px-1 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                          Earlier
                        </p>
                        <div className="flex flex-col gap-1.5">
                          {earlierAlerts.map((a) => renderNotifRow(a, false))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
