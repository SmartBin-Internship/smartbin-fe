import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Search,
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
  AlertTriangle,
  AlertCircle,
  WifiOff,
  Info,
  CheckCheck,
  X,
  CornerDownLeft,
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

// Icon per alert type (used in the icon badge)
function getAlertIcon(type: string) {
  switch (type) {
    case "bin_full":
    case "sensor_fault":
    case "damage_reported":
      return AlertTriangle;
    case "bin_warning":
    case "battery_low":
      return AlertCircle;
    case "bin_offline":
      return WifiOff;
    case "bin_collected":
    case "maintenance_updated":
    case "maintenance_requested":
      return Info;
    default:
      return Bell;
  }
}

// Icon background per type (used for the badge behind the icon)
function getAlertIconBg(type: string) {
  switch (type) {
    case "bin_full":
    case "sensor_fault":
    case "damage_reported":
      return "bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400";
    case "bin_warning":
      return "bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400";
    case "battery_low":
      return "bg-orange-50 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400";
    case "bin_offline":
      return "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";
    case "bin_collected":
      return "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400";
    default:
      return "bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400";
  }
}

// Short relative time: "3s", "20 mn", "2h", "5d"
function formatRelativeTime(iso: string, locale = "en"): string {
  try {
    const then = new Date(iso).getTime();
    if (Number.isNaN(then)) return "";
    const diffMs = Date.now() - then;
    const sec = Math.round(diffMs / 1000);
    const min = Math.round(sec / 60);
    const hr = Math.round(min / 60);
    const day = Math.round(hr / 24);

    if (sec < 45) return `${sec}s`;
    if (min < 60) return `${min} mn`;
    if (hr < 24) return `${hr}h`;
    if (day < 30) return `${day}d`;
    return new Date(iso).toLocaleDateString(locale, {
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

// Highlight the matched substring in a label (safe — no dangerouslySetInnerHTML)
function HighlightMatch({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;
  const q = query.trim();
  if (!q) return <>{text}</>;
  const lower = text.toLowerCase();
  const target = q.toLowerCase();
  const idx = lower.indexOf(target);
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded bg-emerald-100 px-0.5 text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-100">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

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
  const [notifTab, setNotifTab] = useState<"all" | "unread">("all");
  const [activeIndex, setActiveIndex] = useState(-1);

  const wrapRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const cachedUnresolvedRef = useRef<Alert[]>([]);
  const seenIdsRef = useRef<Set<string>>(loadSeenAlertIds(user?.id));
  const dismissedNotifRef = useRef<Set<string>>(
    loadDismissedNotifIds(user?.id),
  );

  const recentKey = user?.id
    ? `smartbin_recent_searches_${user.id}`
    : "smartbin_recent_searches_guest";

  const newAlerts = useMemo(
    () => notifAlerts.filter((a) => !seenIdsRef.current.has(a.id)),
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
    // Refresh bell when maintenance status changes.
    // Short debounce so BE can commit MAINTENANCE_UPDATED before fetch.
    let maintenanceDebounce: number | null = null;
    const onMaintenanceUpdated = () => {
      if (maintenanceDebounce != null) {
        window.clearTimeout(maintenanceDebounce);
      }
      // Immediate attempt
      void fetchUnread();
      // Trailing fetch in case alert row was slightly after the event
      maintenanceDebounce = window.setTimeout(() => {
        maintenanceDebounce = null;
        void fetchUnread();
      }, 300);
    };

    window.addEventListener("alerts-updated", onAlertsUpdated);
    window.addEventListener("owner-prefs-updated", onPrefsUpdated);
    window.addEventListener("alerts-seen-updated", onSeenUpdated);
    window.addEventListener("maintenance-updated", onMaintenanceUpdated);

    return () => {
      cancelled = true;
      clearInterval(interval);
      window.removeEventListener("alerts-updated", onAlertsUpdated);
      window.removeEventListener("owner-prefs-updated", onPrefsUpdated);
      window.removeEventListener("alerts-seen-updated", onSeenUpdated);
      window.removeEventListener("maintenance-updated", onMaintenanceUpdated);
      if (maintenanceDebounce != null) {
        window.clearTimeout(maintenanceDebounce);
      }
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

  // "/" hotkey focuses the search input (skip when typing in an input)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/") return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      inputRef.current?.focus();
      setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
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
  const matchedNav = useMemo(
    () =>
      q.length === 0
        ? []
        : navSearchItems.filter((item) => {
            const label = t(`nav.${item.key}`).toLowerCase();
            return (
              label.includes(q) ||
              item.keywords.some((k) => k.toLowerCase().includes(q))
            );
          }),
    [q, t],
  );
  const matchedBins = useMemo(
    () =>
      q.length === 0
        ? []
        : bins.filter(
            (b) =>
              b.name.toLowerCase().includes(q) ||
              b.location.toLowerCase().includes(q),
          ),
    [bins, q],
  );
  const hasResults = matchedNav.length > 0 || matchedBins.length > 0;

  // Flat list of selectable rows for keyboard navigation
  type SelectableRow =
    | { kind: "recent"; term: string }
    | { kind: "nav"; path: string; label: string }
    | { kind: "bin"; id: string; name: string };

  const selectableRows: SelectableRow[] = useMemo(() => {
    if (open && q.length === 0 && recent.length > 0) {
      return recent.map((term) => ({ kind: "recent", term }));
    }
    const rows: SelectableRow[] = [];
    for (const item of matchedNav) {
      rows.push({ kind: "nav", path: item.path, label: t(`nav.${item.key}`) });
    }
    for (const bin of matchedBins.slice(0, 6)) {
      rows.push({ kind: "bin", id: bin.id, name: bin.name });
    }
    return rows;
  }, [open, q, recent, matchedNav, matchedBins, t]);

  const go = (path: string, labelForRecent?: string) => {
    if (labelForRecent) saveRecent(labelForRecent);
    else if (query.trim()) saveRecent(query);
    setQuery("");
    setOpen(false);
    setActiveIndex(-1);
    navigate(path);
  };

  const runRow = (row: SelectableRow) => {
    if (row.kind === "recent") {
      setQuery(row.term);
      setOpen(true);
      setActiveIndex(-1);
      inputRef.current?.focus();
      return;
    }
    if (row.kind === "nav") {
      go(row.path, row.label);
      return;
    }
    go(`/owner/bins/${row.id}`, row.name);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeIndex >= 0 && activeIndex < selectableRows.length) {
      runRow(selectableRows[activeIndex]);
      return;
    }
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

  const onSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) setOpen(true);
      setActiveIndex((i) =>
        selectableRows.length === 0 ? -1 : (i + 1) % selectableRows.length,
      );
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) setOpen(true);
      setActiveIndex((i) =>
        selectableRows.length === 0
          ? -1
          : (i - 1 + selectableRows.length) % selectableRows.length,
      );
      return;
    }
    if (e.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
      return;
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
    const AlertIcon = getAlertIcon(alert.type);

    const district =
      (
        alert.bin as { district?: string | null } | null | undefined
      )?.district?.trim() || null;

    // Readable trigger time, e.g. "Sep 28, 14:26"
    const triggeredClock = (() => {
      try {
        return new Date(alert.triggeredAt).toLocaleString(undefined, {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
      } catch {
        return "";
      }
    })();

    const metaLine = [district, triggeredClock].filter(Boolean).join(" · ");

    return (
      <div
        key={alert.id}
        className={`group flex items-stretch overflow-hidden rounded-xl border transition ${
          isNew
            ? "border-emerald-200/70 bg-emerald-50/30 hover:border-emerald-300 dark:border-emerald-900/40 dark:bg-emerald-950/10 dark:hover:border-emerald-700"
            : "border-slate-200/70 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/70 dark:hover:border-slate-600"
        }`}
      >
        {/* Colored strip */}
        <div className={`w-1 shrink-0 ${getStripClass(alert.type)}`} />

        {/* Icon badge */}
        <div className="flex items-center pl-2">
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${getAlertIconBg(alert.type)}`}
          >
            <AlertIcon className="h-4 w-4" />
          </div>
        </div>

        {/* Main content */}
        <button
          type="button"
          onClick={() => {
            markAlertSeen(alert.id);
            setNotifOpen(false);
            navigate("/owner/alerts");
          }}
          className="flex min-w-0 flex-1 cursor-pointer flex-col gap-1 border-none bg-transparent px-2.5 py-2 text-left"
        >
          {/* Row 1: type badge + short timestamp (right) */}
          <div className="flex items-center justify-between gap-2">
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${getAlertBadgeClass(alert.type)}`}
            >
              {getAlertLabel(alert.type)}
            </span>
            <span className="shrink-0 whitespace-nowrap text-xs font-medium tabular-nums text-slate-600 dark:text-slate-400">
              {formatRelativeTime(alert.triggeredAt)}
            </span>
          </div>

          {/* Row 2: the actual message (bigger + more contrast) */}
          <p className="m-0 line-clamp-3 text-[15px] font-medium leading-snug text-slate-800 dark:text-slate-100">
            <span className="font-bold text-slate-900 dark:text-white">
              {binName || "Problem"}:
            </span>{" "}
            {text}
          </p>

          {/* Row 3: district · trigger clock (left) + NEW pill (right) */}
          {(metaLine || isNew) && (
            <div className="flex items-center justify-between gap-2">
              <p className="m-0 min-w-0 truncate text-xs font-medium text-slate-600 dark:text-slate-400">
                {metaLine}
              </p>
              {isNew && (
                <span className="shrink-0 rounded-md bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white dark:bg-blue-500">
                  New
                </span>
              )}
            </div>
          )}
        </button>

        {/* Row actions */}
        <div className="flex flex-col items-center justify-center gap-0.5 pr-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          {isNew && (
            <button
              type="button"
              title="Mark as read"
              aria-label="Mark as read"
              onClick={(e) => {
                e.stopPropagation();
                markAlertSeen(alert.id);
              }}
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg border-none bg-transparent text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-900/30"
            >
              <CheckCheck className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            title="Dismiss"
            aria-label="Dismiss"
            onClick={(e) => clearNotifAlert(alert, e)}
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg border-none bg-transparent text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/30"
          >
            ×
          </button>
        </div>
      </div>
    );
  };

  return (
    <header className="flex min-h-[4.25rem] flex-wrap items-center justify-between gap-y-2 border-b border-slate-200 bg-white px-4 py-2 transition-colors dark:border-slate-700 dark:bg-[#111827] sm:h-[4.25rem] sm:flex-nowrap sm:gap-y-0 sm:py-0 sm:px-6 lg:px-8">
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

      <div className="contents sm:flex sm:min-w-0 sm:flex-1 sm:items-center sm:justify-end sm:gap-2.5 lg:gap-4">
        <div
          ref={wrapRef}
          className="relative order-last basis-full sm:order-none sm:w-52 sm:basis-auto sm:flex-none md:w-72 lg:w-80 xl:w-96"
        >
          <form onSubmit={onSubmit} className="group/search">
            {/* Search icon — turns emerald on focus */}
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within/search:text-emerald-600 dark:group-focus-within/search:text-emerald-400" />

            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
                setActiveIndex(-1);
              }}
              onFocus={() => setOpen(true)}
              onKeyDown={onSearchKeyDown}
              placeholder={t("common.search")}
              spellCheck={false}
              autoComplete="off"
              className="w-full rounded-full border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-20 text-sm text-slate-700 shadow-sm outline-none transition-all duration-150 placeholder:text-slate-400 hover:border-slate-300 hover:bg-white focus:border-emerald-500 focus:bg-white focus:shadow-md focus:shadow-emerald-500/10 focus:ring-4 focus:ring-emerald-500/15 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:placeholder:text-slate-500 dark:hover:border-slate-500 dark:hover:bg-slate-800 dark:focus:border-emerald-400 dark:focus:bg-slate-800"
            />

            {/* Clear button (only when there's text) */}
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setActiveIndex(-1);
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-none bg-slate-200 text-slate-500 transition hover:bg-slate-300 hover:text-slate-700 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600 dark:hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}

            {/* "/" hint (only when input is empty and not focused) */}
            {query.length === 0 && (
              <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 select-none items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 shadow-sm dark:border-slate-600 dark:bg-slate-700 dark:text-slate-400 sm:flex">
                /
              </kbd>
            )}
          </form>

          {open && (
            <div className="absolute left-0 right-0 top-full z-[1001] mt-2 max-h-80 overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5 ring-1 ring-black/5 dark:border-slate-700 dark:bg-[#1E293B] dark:shadow-black/40 dark:ring-white/5">
              {q.length === 0 && recent.length > 0 && (
                <div className="p-2">
                  <p className="m-0 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                    {t("common.recent")}
                  </p>
                  {recent.map((term, i) => {
                    const isActive = activeIndex === i;
                    return (
                      <button
                        key={term}
                        type="button"
                        onMouseEnter={() => setActiveIndex(i)}
                        onClick={() => {
                          setQuery(term);
                          setOpen(true);
                          setActiveIndex(-1);
                          inputRef.current?.focus();
                        }}
                        className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg border-none px-2.5 py-2.5 text-left text-sm transition ${
                          isActive
                            ? "bg-emerald-50 text-emerald-900 dark:bg-emerald-900/30 dark:text-emerald-100"
                            : "bg-transparent text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
                        }`}
                      >
                        <Search className="h-4 w-4 text-slate-400" />
                        <span className="truncate">
                          <HighlightMatch text={term} query={query} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {q.length > 0 && (
                <>
                  {!hasResults && (
                    <p className="m-0 px-3 py-6 text-center text-sm text-slate-500">
                      {t("common.noResults", { query })}
                    </p>
                  )}
                  {matchedNav.length > 0 && (
                    <div className="p-2">
                      <p className="m-0 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                        {t("common.pages")}
                      </p>
                      {matchedNav.map((item, i) => {
                        const Icon = item.icon;
                        const label = t(`nav.${item.key}`);
                        const isActive = activeIndex === i;
                        return (
                          <button
                            key={item.path}
                            type="button"
                            onMouseEnter={() => setActiveIndex(i)}
                            onClick={() => go(item.path, label)}
                            className={`flex w-full cursor-pointer items-center gap-3 rounded-lg border-none px-2.5 py-2.5 text-left text-sm transition ${
                              isActive
                                ? "bg-emerald-50 text-emerald-900 dark:bg-emerald-900/30 dark:text-emerald-100"
                                : "bg-transparent text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
                            }`}
                          >
                            <Icon className="h-4 w-4 shrink-0 text-slate-400" />
                            <span className="truncate">
                              <HighlightMatch text={label} query={query} />
                            </span>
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
                      {matchedBins.slice(0, 6).map((bin, j) => {
                        const idx = matchedNav.length + j;
                        const isActive = activeIndex === idx;
                        return (
                          <button
                            key={bin.id}
                            type="button"
                            onMouseEnter={() => setActiveIndex(idx)}
                            onClick={() =>
                              go(`/owner/bins/${bin.id}`, bin.name)
                            }
                            className={`flex w-full cursor-pointer flex-col rounded-lg border-none px-2.5 py-2.5 text-left transition ${
                              isActive
                                ? "bg-emerald-50 dark:bg-emerald-900/30"
                                : "bg-transparent hover:bg-slate-100 dark:hover:bg-slate-700"
                            }`}
                          >
                            <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                              <HighlightMatch text={bin.name} query={query} />
                            </span>
                            <span className="truncate text-xs text-slate-500 dark:text-slate-400">
                              {bin.location}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              )}

              {/* Footer hint with keyboard legend */}
              {(q.length > 0 || recent.length > 0) && (
                <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-3 py-2 text-[10px] text-slate-400 dark:border-slate-700">
                  <span className="flex items-center gap-1">
                    <kbd className="rounded border border-slate-200 bg-white px-1 py-0.5 font-semibold dark:border-slate-600 dark:bg-slate-700">
                      ↑↓
                    </kbd>
                    Navigate
                  </span>
                  <span className="flex items-center gap-1">
                    <CornerDownLeft className="h-3 w-3" />
                    Select
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="rounded border border-slate-200 bg-white px-1 py-0.5 font-semibold dark:border-slate-600 dark:bg-slate-700">
                      Esc
                    </kbd>
                    Close
                  </span>
                </div>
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
              <div className="absolute right-0 top-full z-[1001] mt-2 flex max-h-[32rem] w-[24rem] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl ring-1 ring-black/5 dark:border-slate-700 dark:bg-[#1E293B] dark:ring-white/5">
                {/* Header */}
                <div className="sticky top-0 z-10 flex shrink-0 items-center justify-between gap-2 border-b border-slate-100 bg-white px-4 py-3 dark:border-slate-700 dark:bg-[#1E293B]">
                  <div className="flex items-center gap-2">
                    <p className="m-0 text-sm font-bold text-slate-900 dark:text-slate-100">
                      Notifications
                    </p>
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-900/40 dark:text-rose-300">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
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

                {/* Tabs */}
                <div className="flex shrink-0 gap-2 border-b border-slate-100 px-4 py-2 dark:border-slate-700">
                  {(["all", "unread"] as const).map((tab) => {
                    const active = notifTab === tab;
                    const count =
                      tab === "all" ? notifAlerts.length : newAlerts.length;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setNotifTab(tab)}
                        className={`cursor-pointer rounded-full border-none px-3 py-1 text-xs font-semibold transition ${
                          active
                            ? "bg-slate-900 text-white dark:bg-emerald-500 dark:!text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:!text-white dark:hover:bg-slate-600"
                        }`}
                      >
                        {tab === "all" ? "All" : "Unread"} ({count})
                      </button>
                    );
                  })}
                </div>

                {/* List */}
                <div className="min-h-0 flex-1 overflow-y-auto p-2.5">
                  {notifAlerts.length === 0 ? (
                    <p className="m-0 px-3 py-10 text-center text-xs text-slate-500">
                      No notifications
                    </p>
                  ) : notifTab === "unread" && newAlerts.length === 0 ? (
                    <p className="m-0 px-3 py-10 text-center text-xs text-slate-500">
                      You're all caught up
                    </p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {(notifTab === "all" ? notifAlerts : newAlerts).map((a) =>
                        renderNotifRow(a, !seenIdsRef.current.has(a.id)),
                      )}
                    </div>
                  )}
                </div>

                {/* Footer */}
                {notifAlerts.length > 0 && (
                  <div className="flex shrink-0 items-center justify-between border-t border-slate-100 bg-slate-50/60 px-4 py-2.5 dark:border-slate-700 dark:bg-slate-800/40">
                    <button
                      type="button"
                      onClick={() => {
                        const ids = notifAlerts.map((a) => a.id);
                        const key = user?.id
                          ? `smartbin_seen_alerts_${user.id}`
                          : "smartbin_seen_alerts_guest";
                        try {
                          const raw = localStorage.getItem(key);
                          const arr: string[] = raw ? JSON.parse(raw) : [];
                          const set = new Set(Array.isArray(arr) ? arr : []);
                          ids.forEach((id) => set.add(id));
                          localStorage.setItem(key, JSON.stringify([...set]));
                          seenIdsRef.current = set;
                          setUnreadCount(0);
                          setSeenTick((n) => n + 1);
                          window.dispatchEvent(
                            new Event("alerts-seen-updated"),
                          );
                        } catch {
                          // ignore
                        }
                      }}
                      className="cursor-pointer border-none bg-transparent text-[11px] font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                    >
                      Mark all read
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const dismissed = new Set(dismissedNotifRef.current);
                        notifAlerts.forEach((alert) => dismissed.add(alert.id));
                        dismissedNotifRef.current = dismissed;
                        saveDismissedNotifIds(user?.id, dismissed);
                        setNotifAlerts([]);
                        setUnreadCount(0);
                        setSeenTick((n) => n + 1);
                      }}
                      className="cursor-pointer border-none bg-transparent text-[11px] font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300"
                    >
                      Clear all
                    </button>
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
