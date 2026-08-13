import React, { useState, useEffect, useRef } from 'react';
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
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useUser } from '../../contexts/UserContext';
import { binService } from '../../services/bin.service';
import type { BinCard } from '../../types/bin';
import { LanguageSwitcher } from '../common/LanguageSwitcher';

interface OwnerNavbarProps {
  darkMode: boolean;
  toggleDarkMode: () => void;
  setSidebarOpen: (open: boolean) => void;
}

const MAX_RECENT = 4;

const navSearchItems = [
  {
    key: 'dashboard',
    path: '/owner/dashboard',
    icon: LayoutDashboard,
    keywords: ['dashboard', 'overview', 'home', 'ផ្ទាំង', '仪表板'],
  },
  {
    key: 'myBins',
    path: '/owner/bins',
    icon: Trash2,
    keywords: ['bins', 'my bins', 'bin list', 'ធុង', '垃圾桶'],
  },
  {
    key: 'map',
    path: '/owner/map',
    icon: MapPin,
    keywords: ['map', 'location', 'gps', 'ផែនទី', '地图'],
  },
  {
    key: 'alerts',
    path: '/owner/alerts',
    icon: BellRing,
    keywords: ['alerts', 'notifications', 'warning', 'ជូនដំណឹង', '警报'],
  },
  {
    key: 'staff',
    path: '/owner/staff',
    icon: Users,
    keywords: ['staff', 'team', 'users', 'បុគ្គលិក', '员工'],
  },
  {
    key: 'maintenance',
    path: '/owner/maintenance',
    icon: Wrench,
    keywords: ['maintenance', 'repair', 'fix', 'ជួសជុល', '维修'],
  },
  {
    key: 'settings',
    path: '/owner/settings',
    icon: Settings,
    keywords: ['settings', 'profile', 'account', 'password', 'កំណត់', '设置'],
  },
] as const;

export const OwnerNavbar: React.FC<OwnerNavbarProps> = ({
  darkMode,
  toggleDarkMode,
  setSidebarOpen,
}) => {
  const navigate = useNavigate();
  const { user } = useUser();
  const { t } = useTranslation();

  const [query, setQuery] = useState('');
  const [bins, setBins] = useState<BinCard[]>([]);
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const wrapRef = useRef<HTMLDivElement>(null);

  const recentKey = user?.id
    ? `smartbin_recent_searches_${user.id}`
    : 'smartbin_recent_searches_guest';

  useEffect(() => {
    try {
      const saved = localStorage.getItem(recentKey);
      setRecent(saved ? JSON.parse(saved) : []);
    } catch {
      setRecent([]);
    }
  }, [recentKey]);

  useEffect(() => {
    binService.getCards().then(setBins).catch(() => setBins([]));
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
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

    setQuery('');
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

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 transition-colors dark:border-slate-700 dark:bg-[#111827] sm:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setSidebarOpen(true)}
          className="cursor-pointer border-none bg-transparent text-slate-600 dark:text-slate-300 lg:hidden"
        >
          <Menu className="h-6 w-6" />
        </button>
        <h2 className="m-0 text-base font-bold text-slate-900 dark:text-slate-100 sm:text-lg">
          SmartBin
        </h2>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        {/* Search */}
        <div ref={wrapRef} className="relative hidden w-48 sm:block md:w-72">
          <form onSubmit={onSubmit}>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              placeholder={t('common.search')}
              className="w-full rounded-full border border-slate-200 bg-slate-100 py-1.5 pl-9 pr-4 text-xs text-slate-700 outline-none focus:ring-1 focus:ring-emerald-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
            />
          </form>

          {open && (
            <div className="absolute left-0 right-0 top-full z-50 mt-1.5 max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-[#1E293B]">
              {q.length === 0 && recent.length > 0 && (
                <div className="p-1.5">
                  <p className="m-0 px-2 py-1 text-[10px] font-bold uppercase text-slate-400">
                    {t('common.recent')}
                  </p>
                  {recent.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        setQuery(term);
                        setOpen(true);
                      }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-lg border-none bg-transparent px-2.5 py-2 text-left text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      <Search className="h-3.5 w-3.5 text-slate-400" />
                      {term}
                    </button>
                  ))}
                </div>
              )}

              {q.length > 0 && (
                <>
                  {!hasResults && (
                    <p className="m-0 px-3 py-3 text-xs text-slate-500">
                      {t('common.noResults', { query })}
                    </p>
                  )}

                  {matchedNav.length > 0 && (
                    <div className="p-1.5">
                      <p className="m-0 px-2 py-1 text-[10px] font-bold uppercase text-slate-400">
                        {t('common.pages')}
                      </p>
                      {matchedNav.map((item) => {
                        const Icon = item.icon;
                        const label = t(`nav.${item.key}`);
                        return (
                          <button
                            key={item.path}
                            type="button"
                            onClick={() => go(item.path, label)}
                            className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg border-none bg-transparent px-2.5 py-2 text-left text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            <Icon className="h-3.5 w-3.5 text-slate-400" />
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {matchedBins.length > 0 && (
                    <div className="border-t border-slate-100 p-1.5 dark:border-slate-700">
                      <p className="m-0 px-2 py-1 text-[10px] font-bold uppercase text-slate-400">
                        {t('common.bins')}
                      </p>
                      {matchedBins.slice(0, 6).map((bin) => (
                        <button
                          key={bin.id}
                          type="button"
                          onClick={() => go(`/owner/bins/${bin.id}`, bin.name)}
                          className="flex w-full cursor-pointer flex-col rounded-lg border-none bg-transparent px-2.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700"
                        >
                          <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                            {bin.name}
                          </span>
                          <span className="text-[11px] text-slate-500">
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

        {/* Language */}
        <LanguageSwitcher />

        {/* Theme */}
        <button
          onClick={toggleDarkMode}
          className="cursor-pointer border-none bg-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white"
          title={darkMode ? 'Light Mode' : 'Dark Mode'}
        >
          {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* User */}
        <div className="flex items-center gap-3 border-l border-slate-200 pl-4 dark:border-slate-700">
          <div
            onClick={() => navigate('/owner/settings')}
            className="flex cursor-pointer items-center gap-2 transition hover:opacity-80"
            title="Go to Settings"
          >
            {user?.avatar_url ? (
              <img
                src={user.avatar_url}
                alt="Avatar"
                className="h-8 w-8 rounded-full border border-slate-200 object-cover dark:border-slate-600"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                <User className="h-4 w-4" />
              </div>
            )}
            <div className="hidden text-left md:block">
              <p className="m-0 text-xs font-bold text-slate-900 dark:text-slate-100">
                {user?.name || 'User'}
              </p>
              <p className="m-0 text-[10px] text-slate-500 dark:text-slate-400">
                {user?.role || 'Role'}
              </p>
            </div>
          </div>

          <button className="relative cursor-pointer border-none bg-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white">
            <Bell className="h-4 w-4" />
            <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-rose-500" />
          </button>
        </div>
      </div>
    </header>
  );
};
