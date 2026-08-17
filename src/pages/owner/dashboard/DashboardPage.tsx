import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  Trash2,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  WifiOff,
  ArrowUpRight,
  Battery,
  Loader2,
  Clock,
} from 'lucide-react';
import { OSMMap } from '../../../components/map/OSMMap';
import { binService } from '../../../services/bin.service';
import type { BinCard } from '../../../types/bin';

const statusConfig = {
  available: {
    labelKey: 'common.available',
    badge:
      'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400',
    bar: 'bg-emerald-500',
    border: 'border-emerald-200 dark:border-emerald-800',
    textColor: 'text-emerald-600 dark:text-emerald-400',
    iconBg: 'bg-emerald-100 dark:bg-emerald-900/30',
  },
  warning: {
    labelKey: 'common.warning',
    badge:
      'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400',
    bar: 'bg-amber-500',
    border: 'border-amber-200 dark:border-amber-800',
    textColor: 'text-amber-600 dark:text-amber-400',
    iconBg: 'bg-amber-100 dark:bg-amber-900/30',
  },
  full: {
    labelKey: 'common.full',
    badge: 'bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-400',
    bar: 'bg-rose-500',
    border: 'border-rose-200 dark:border-rose-800',
    textColor: 'text-rose-600 dark:text-rose-400',
    iconBg: 'bg-rose-100 dark:bg-rose-900/30',
  },
  offline: {
    labelKey: 'common.offline',
    badge: 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300',
    bar: 'bg-slate-400',
    border: 'border-slate-200 dark:border-slate-700',
    textColor: 'text-slate-500 dark:text-slate-400',
    iconBg: 'bg-slate-100 dark:bg-slate-800',
  },
} as const;

const cardHover = {
  whileHover: { y: -4, scale: 1.02 },
  whileTap: { scale: 0.98 },
  transition: { type: 'spring' as const, stiffness: 320, damping: 22 },
};

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [bins, setBins] = useState<BinCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      setBins(await binService.getCards());
    } catch (err: unknown) {
      setBins([]);
      setError(err instanceof Error ? err.message : t('dashboard.loadError'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  const stats = {
    total: bins.length,
    available: bins.filter((b) => b.status === 'available').length,
    warning: bins.filter((b) => b.status === 'warning').length,
    full: bins.filter((b) => b.status === 'full').length,
    offline: bins.filter((b) => b.status === 'offline').length,
  };

  const needsAttention = bins
    .filter((b) => ['full', 'warning', 'offline'].includes(b.status))
    .slice(0, 5);

  const individualBins = bins.slice(0, 4);

  return (
    <motion.div
      className="space-y-6 text-left"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
    >
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="m-0 text-lg font-bold text-slate-900 dark:text-slate-100 sm:text-xl">
            {t('dashboard.title')}
          </h1>
          <p className="m-0 mt-1 text-xs text-slate-500 dark:text-slate-400">
            {t('dashboard.subtitle')}
          </p>
        </div>
        <button
          onClick={() => navigate('/owner/bins')}
          className="flex cursor-pointer items-center gap-1.5 self-start rounded-xl border-none bg-emerald-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 motion-safe:active:scale-[0.98] dark:bg-emerald-600"
        >
          {t('dashboard.viewMyBins')} <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-900/20 dark:text-rose-300">
          <span>{error}</span>
          <button
            onClick={() => void load()}
            className="cursor-pointer border-none bg-transparent text-xs font-semibold underline"
          >
            {t('common.retry')}
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          {
            label: t('common.totalBins'),
            value: stats.total,
            icon: Trash2,
            textColor: 'text-slate-600 dark:text-slate-400',
            iconBg: 'bg-slate-100 dark:bg-slate-800',
          },
          {
            label: t('common.available'),
            value: stats.available,
            icon: CheckCircle2,
            textColor: statusConfig.available.textColor,
            iconBg: statusConfig.available.iconBg,
          },
          {
            label: t('common.warning'),
            value: stats.warning,
            icon: AlertTriangle,
            textColor: statusConfig.warning.textColor,
            iconBg: statusConfig.warning.iconBg,
          },
          {
            label: t('common.full'),
            value: stats.full,
            icon: AlertCircle,
            textColor: statusConfig.full.textColor,
            iconBg: statusConfig.full.iconBg,
          },
          {
            label: t('common.offline'),
            value: stats.offline,
            icon: WifiOff,
            textColor: statusConfig.offline.textColor,
            iconBg: statusConfig.offline.iconBg,
          },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              {...cardHover}
              transition={{
                ...cardHover.transition,
                delay: i * 0.05,
                duration: 0.25,
              }}
              className="flex cursor-default items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-[#1E293B]"
            >
              <div>
                <p
                  className={`text-xs font-semibold uppercase tracking-wider ${s.textColor}`}
                >
                  {s.label}
                </p>
                <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {loading ? '—' : s.value}
                </p>
              </div>
              <div className={`rounded-lg p-2 ${s.iconBg}`}>
                <Icon className={`h-5 w-5 ${s.textColor}`} />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Map & Needs Attention */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="h-[300px] overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 sm:h-[380px] lg:col-span-2">
          <OSMMap bins={bins} />
        </div>
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-[#1E293B]">
          <div>
            <h3 className="m-0 flex items-center gap-1.5 text-sm font-bold text-rose-600 dark:text-rose-400">
              <span className="h-2 w-2 rounded-full bg-rose-600" />{' '}
              {t('dashboard.needsAttention')}
            </h3>
            <div className="mt-4 space-y-3">
              {loading && (
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Loader2 className="h-4 w-4 animate-spin" />{' '}
                  {t('common.loading')}
                </div>
              )}
              {!loading && needsAttention.length === 0 && (
                <p className="m-0 text-xs text-slate-500">
                  {t('dashboard.noAttention')}
                </p>
              )}
              {needsAttention.map((bin) => {
                const cfg = statusConfig[bin.status];
                return (
                  <button
                    key={bin.id}
                    type="button"
                    onClick={() => navigate(`/owner/bins/${bin.id}`)}
                    className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:shadow-md motion-safe:active:scale-[0.99] dark:border-slate-700 dark:bg-[#1E293B]"
                  >
                    <div className="flex items-start justify-between">
                      <div className="min-w-0 flex-1">
                        <p className="m-0 text-xs font-bold text-slate-800 dark:text-slate-100">
                          {bin.name}
                        </p>
                        <p className="m-0 mt-0.5 text-[11px] text-slate-500">
                          {bin.location}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-md px-2 py-0.5 text-[9px] font-bold ${cfg.badge}`}
                      >
                        {t(cfg.labelKey)}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-1 text-[10px] text-slate-400">
                      <Clock className="h-3 w-3" />
                      <span>
                        {t('common.updated')}: {bin.lastUpdated}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
          <button
            onClick={() => navigate('/owner/alerts')}
            className="mt-4 w-full cursor-pointer rounded-xl border-none bg-blue-600 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 motion-safe:active:scale-[0.98] dark:bg-blue-500"
          >
            {t('dashboard.viewAllAlerts')}
          </button>
        </div>
      </div>

      {/* Individual Bin Status */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="m-0 text-sm font-bold text-slate-800 dark:text-slate-100">
            {t('dashboard.individualStatus')}
          </h3>
          <button
            onClick={() => navigate('/owner/bins')}
            className="cursor-pointer border-none bg-transparent text-xs font-semibold text-emerald-600 transition hover:underline"
          >
            {t('common.viewAll')} →
          </button>
        </div>
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin" />{' '}
            {t('dashboard.loadingBins')}
          </div>
        ) : individualBins.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500 dark:border-slate-700">
            {error ? t('dashboard.loadError') : t('dashboard.noBins')}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {individualBins.map((bin, i) => {
              const cfg = statusConfig[bin.status];
              return (
                <motion.button
                  key={bin.id}
                  type="button"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 + i * 0.04 }}
                  whileHover={{ y: -3, scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate(`/owner/bins/${bin.id}`)}
                  className={`cursor-pointer rounded-2xl border ${cfg.border} bg-white p-4 text-left shadow-sm dark:bg-[#1E293B]`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="m-0 truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                        {bin.name}
                      </p>
                      <p className="m-0 mt-0.5 truncate text-[11px] text-slate-500">
                        {bin.location}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 text-[9px] font-bold ${cfg.badge}`}
                    >
                      {t(cfg.labelKey)}
                    </span>
                  </div>
                  <div className="mt-4">
                    <div className="flex justify-between text-[10px] font-bold text-slate-400">
                      <span>{t('dashboard.fillLevel')}</span>
                      <span>
                        {bin.fill !== null ? `${bin.fill}%` : t('common.na')}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                      {bin.fill !== null && (
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${cfg.bar}`}
                          style={{ width: `${bin.fill}%` }}
                        />
                      )}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Battery className="h-3.5 w-3.5" />
                      {bin.battery !== null
                        ? `${bin.battery}%`
                        : t('common.na')}
                    </span>
                    <span>{bin.lastUpdated}</span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
};
