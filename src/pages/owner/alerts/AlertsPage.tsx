import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { mockAlerts } from '../../../mock/alerts';
import {
  AlertCircle,
  BellRing,
  WifiOff,
  Info,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

const typeConfig = {
  critical: {
    labelKey: 'common.critical',
    color: 'text-rose-600 dark:text-rose-400',
    accentBorder: 'border-l-rose-500',
    iconBg: 'bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-400',
    badge: 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
    icon: AlertTriangle,
  },
  warning: {
    labelKey: 'common.warning',
    color: 'text-amber-600 dark:text-amber-400',
    accentBorder: 'border-l-amber-500',
    iconBg: 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400',
    badge: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    icon: AlertCircle,
  },
  offline: {
    labelKey: 'common.offline',
    color: 'text-slate-600 dark:text-slate-300',
    accentBorder: 'border-l-slate-400 dark:border-l-slate-500',
    iconBg: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
    badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    icon: WifiOff,
  },
  info: {
    labelKey: 'common.info',
    color: 'text-blue-600 dark:text-blue-400',
    accentBorder: 'border-l-blue-500',
    iconBg: 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400',
    badge: 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    icon: Info,
  },
} as const;

const isUuid = (value: string): boolean =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );

export const AlertsPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'all' | 'unread' | 'critical' | 'offline'>(
    'all',
  );

  const filtered = mockAlerts.filter((a) => {
    if (filter === 'unread') return !a.isRead;
    if (filter === 'critical') return a.type === 'critical';
    if (filter === 'offline') return a.type === 'offline';
    return true;
  });

  const unresolvedCount = mockAlerts.filter((a) => !a.isRead).length;
  const offlineCount = mockAlerts.filter((a) => a.type === 'offline').length;
  const criticalCount = mockAlerts.filter((a) => a.type === 'critical').length;

  const filterLabel = (f: typeof filter) => {
    if (f === 'all') return t('common.all');
    if (f === 'unread') return t('common.unread');
    if (f === 'critical') return t('common.critical');
    return t('common.offline');
  };

  return (
    <div className="space-y-6 text-left">
      <div>
        <h1 className="m-0 text-lg font-bold text-slate-900 dark:text-slate-100 sm:text-xl">
          {t('alerts.title')}
        </h1>
        <p className="m-0 mt-1 text-xs text-slate-500 dark:text-slate-400">
          {t('alerts.subtitle')}
        </p>
      </div>

      {/* ALERT STATS CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Unresolved */}
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-[#1E293B]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              {t('alerts.unresolved')}
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
              {unresolvedCount}
            </p>
          </div>
          <div className="rounded-lg bg-rose-100 p-2 dark:bg-rose-900/30">
            <AlertCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
          </div>
        </div>

        {/* Bins Offline */}
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-[#1E293B]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              {t('alerts.binsOffline')}
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
              {offlineCount}
            </p>
          </div>
          <div className="rounded-lg bg-slate-100 p-2 dark:bg-slate-800">
            <WifiOff className="h-5 w-5 text-slate-600 dark:text-slate-300" />
          </div>
        </div>

        {/* Critical Alerts */}
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-[#1E293B]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              {t('alerts.critical')}
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
              {criticalCount}
            </p>
          </div>
          <div className="rounded-lg bg-amber-100 p-2 dark:bg-amber-900/30">
            <BellRing className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          </div>
        </div>

        {/* Total Alerts */}
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-[#1E293B]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              {t('alerts.totalAlerts')}
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
              {mockAlerts.length}
            </p>
          </div>
          <div className="rounded-lg bg-blue-100 p-2 dark:bg-blue-900/30">
            <Info className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'unread', 'critical', 'offline'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`cursor-pointer rounded-full border-none px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === f
                ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#1E293B] dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {filterLabel(f)}
          </button>
        ))}
      </div>

      {/* Clean Alert List */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-200 py-12 text-center text-sm text-slate-500 dark:border-slate-700">
            {t('alerts.noAlerts')}
          </div>
        )}

        {filtered.map((alert) => {
          const cfg = typeConfig[alert.type];
          const AlertIcon = cfg.icon;
          const canOpenBin = isUuid(alert.binId);

          return (
            <div
              key={alert.id}
              className={`flex flex-col justify-between gap-4 rounded-xl border border-slate-200 border-l-4 ${cfg.accentBorder} bg-white p-4 shadow-sm transition hover:shadow-md dark:border-slate-700 dark:bg-[#1E293B] sm:flex-row sm:items-center`}
            >
              {/* Left Details Group */}
              <div className="flex items-start gap-3.5 flex-1">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${cfg.iconBg}`}
                >
                  <AlertIcon className="h-4 w-4" />
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${cfg.badge}`}
                    >
                      {t(cfg.labelKey)}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      {alert.time}
                    </span>
                    {!alert.isRead && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400">
                        {t('alerts.new')}
                      </span>
                    )}
                  </div>

                  <p className="m-0 text-sm font-bold text-slate-800 dark:text-slate-100">
                    <span className="text-slate-500 dark:text-slate-400">
                      {alert.binId}
                    </span>{' '}
                    — {alert.title}
                  </p>

                  <p className="m-0 text-xs text-slate-600 dark:text-slate-300">
                    {alert.message}
                  </p>
                </div>
              </div>

              {/* Right Action Buttons */}
              <div className="flex shrink-0 items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-700 sm:border-t-0 sm:pt-0">
                <button
                  type="button"
                  className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-slate-400" />
                  {t('alerts.markAsRead')}
                </button>

                <button
                  type="button"
                  disabled={!canOpenBin}
                  title={canOpenBin ? t('alerts.viewBin') : t('alerts.notice')}
                  onClick={() => {
                    if (canOpenBin) navigate(`/owner/bins/${alert.binId}`);
                  }}
                  className="flex cursor-pointer items-center gap-1.5 rounded-lg border-none bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-emerald-600"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {t('alerts.viewBin')}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <p className="m-0 text-[11px] text-slate-400">{t('alerts.notice')}</p>
    </div>
  );
};
