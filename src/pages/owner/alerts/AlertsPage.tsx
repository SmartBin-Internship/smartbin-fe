import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { mockAlerts } from '../../../mock/alerts';

const typeConfig = {
  critical: {
    labelKey: 'common.critical',
    color: 'text-rose-600 dark:text-rose-400',
    bg: 'bg-rose-50 dark:bg-rose-900/20',
    border: 'border-rose-200 dark:border-rose-800',
  },
  warning: {
    labelKey: 'common.warning',
    color: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-50 dark:bg-amber-900/20',
    border: 'border-amber-200 dark:border-amber-800',
  },
  offline: {
    labelKey: 'common.offline',
    color: 'text-slate-600 dark:text-slate-300',
    bg: 'bg-slate-50 dark:bg-slate-800/50',
    border: 'border-slate-200 dark:border-slate-700',
  },
  info: {
    labelKey: 'common.info',
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    border: 'border-blue-200 dark:border-blue-800',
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

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-rose-100 bg-rose-50/50 p-4 dark:border-rose-900/40 dark:bg-rose-900/10">
          <p className="m-0 text-[10px] font-semibold uppercase text-rose-600 dark:text-rose-400">
            {t('alerts.unresolved')}
          </p>
          <p className="m-0 mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {unresolvedCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-[#1E293B]">
          <p className="m-0 text-[10px] font-semibold uppercase text-slate-500">
            {t('alerts.binsOffline')}
          </p>
          <p className="m-0 mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {offlineCount}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-100 bg-amber-50/50 p-4 dark:border-amber-900/40 dark:bg-amber-900/10">
          <p className="m-0 text-[10px] font-semibold uppercase text-amber-600 dark:text-amber-400">
            {t('alerts.critical')}
          </p>
          <p className="m-0 mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {criticalCount}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4 dark:border-emerald-900/40 dark:bg-emerald-900/10">
          <p className="m-0 text-[10px] font-semibold uppercase text-emerald-600 dark:text-emerald-400">
            {t('alerts.totalAlerts')}
          </p>
          <p className="m-0 mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {mockAlerts.length}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['all', 'unread', 'critical', 'offline'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`cursor-pointer rounded-full border-none px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === f
                ? 'bg-emerald-700 text-white'
                : 'bg-white text-slate-600 dark:bg-[#1E293B] dark:text-slate-300'
            }`}
          >
            {filterLabel(f)}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-200 py-12 text-center text-sm text-slate-500 dark:border-slate-700">
            {t('alerts.noAlerts')}
          </div>
        )}

        {filtered.map((alert) => {
          const cfg = typeConfig[alert.type];
          const canOpenBin = isUuid(alert.binId);

          return (
            <div
              key={alert.id}
              className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center ${cfg.border} ${cfg.bg}`}
            >
              <div className="flex-1">
                <div className="mb-1 flex items-center gap-2">
                  <span className={`text-[10px] font-bold uppercase ${cfg.color}`}>
                    {t(cfg.labelKey)}
                  </span>
                  <span className="text-[10px] text-slate-400">{alert.time}</span>
                  {!alert.isRead && (
                    <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400">
                      {t('alerts.new')}
                    </span>
                  )}
                </div>
                <p className="m-0 text-sm font-bold text-slate-800 dark:text-slate-100">
                  {alert.binId} — {alert.title}
                </p>
                <p className="m-0 mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                  {alert.message}
                </p>
              </div>

              <div className="flex shrink-0 gap-2">
                <button className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {t('alerts.markAsRead')}
                </button>

                <button
                  type="button"
                  disabled={!canOpenBin}
                  title={
                    canOpenBin
                      ? t('alerts.viewBin')
                      : t('alerts.notice')
                  }
                  onClick={() => {
                    if (canOpenBin) {
                      navigate(`/owner/bins/${alert.binId}`);
                    }
                  }}
                  className="cursor-pointer rounded-lg border-none bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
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
