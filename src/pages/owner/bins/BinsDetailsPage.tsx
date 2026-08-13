import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  MapPin,
  Battery,
  AlertTriangle,
  Loader2,
  ArrowLeft,
} from 'lucide-react';
import { binService, toBinCard } from '../../../services/bin.service';
import type { SmartBin, BinCard } from '../../../types/bin';

const statusConfig = {
  available: {
    labelKey: 'common.available',
    messageKey: 'binDetails.normalMessage',
    badge: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400',
    border: 'border-emerald-500',
    banner: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20',
    bannerText: 'text-emerald-700 dark:text-emerald-300',
  },
  warning: {
    labelKey: 'common.warning',
    messageKey: 'binDetails.warningMessage',
    badge: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400',
    border: 'border-amber-500',
    banner: 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20',
    bannerText: 'text-amber-700 dark:text-amber-300',
  },
  full: {
    labelKey: 'common.full',
    messageKey: 'binDetails.fullMessage',
    badge: 'bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-400',
    border: 'border-rose-500',
    banner: 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-900/20',
    bannerText: 'text-rose-700 dark:text-rose-300',
  },
  offline: {
    labelKey: 'common.offline',
    messageKey: 'binDetails.offlineMessage',
    badge: 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300',
    border: 'border-slate-400',
    banner: 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50',
    bannerText: 'text-slate-600 dark:text-slate-300',
  },
} as const;

export const BinDetailsPage: React.FC = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const [raw, setRaw] = useState<SmartBin | null>(null);
  const [bin, setBin] = useState<BinCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await binService.getById(id, controller.signal);
        if (!active) return;
        setRaw(data);
        setBin(toBinCard(data));
      } catch (err: any) {
        if (
          !active ||
          err?.name === 'CanceledError' ||
          err?.code === 'ERR_CANCELED'
        ) {
          return;
        }
        setError(err.message || t('binDetails.binNotFound'));
        setRaw(null);
        setBin(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [id, t]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center gap-2 text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin" />
        {t('binDetails.loadingBin')}
      </div>
    );
  }

  if (error || !bin || !raw) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="m-0 text-slate-500 dark:text-slate-400">
          {error || t('binDetails.binNotFound')}
        </p>
        <Link
          to="/owner/bins"
          className="mt-3 text-sm font-semibold text-emerald-600 hover:underline"
        >
          {t('binDetails.backToBins')}
        </Link>
      </div>
    );
  }

  const cfg = statusConfig[bin.status];

  const batteryLabelKey =
    bin.battery === null
      ? 'binDetails.batteryLabel.na'
      : bin.battery < 30
        ? 'binDetails.batteryLabel.low'
        : bin.battery < 60
          ? 'binDetails.batteryLabel.fair'
          : 'binDetails.batteryLabel.good';

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Link
              to="/owner/bins"
              className="flex items-center gap-1 hover:text-emerald-600"
            >
              <ArrowLeft className="h-3 w-3" /> {t('binDetails.myBins')}
            </Link>
            <span>/</span>
            <span className="text-slate-800 dark:text-slate-200">{bin.name}</span>
          </div>
          <h1 className="m-0 text-lg font-bold text-slate-900 dark:text-slate-100 sm:text-xl">
            {bin.name}
          </h1>
          <p className="m-0 mt-0.5 text-xs text-slate-500">{bin.location}</p>
        </div>
        <span className={`self-start rounded-lg px-3 py-1.5 text-xs font-bold ${cfg.badge}`}>
          {t('binDetails.status')}: {t(cfg.labelKey)}
        </span>
      </div>

      {/* Banner */}
      <div className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${cfg.banner}`}>
        <AlertTriangle className={`h-4 w-4 shrink-0 ${cfg.bannerText}`} />
        <p className={`m-0 text-xs ${cfg.bannerText}`}>{t(cfg.messageKey)}</p>
        <span className="ml-auto whitespace-nowrap text-[10px] text-slate-500">
          {t('binDetails.updated', { time: bin.lastUpdated })}
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-[#1E293B]">
          <p className="m-0 text-[10px] font-semibold uppercase text-slate-400">
            {t('binDetails.currentFillLevel')}
          </p>
          <div className="mt-4 flex items-center justify-center">
            <div
              className={`flex h-28 w-28 items-center justify-center rounded-full border-[6px] ${cfg.border}`}
            >
              <div className="text-center">
                <p className="m-0 text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {bin.fill !== null ? `${bin.fill}%` : t('common.na')}
                </p>
                <p className="m-0 text-[10px] text-slate-400">
                  {t('binDetails.capacity')}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-[#1E293B]">
          <p className="m-0 text-[10px] font-semibold uppercase text-slate-400">
            {t('binDetails.battery')}
          </p>
          <div className="mt-4">
            <p
              className={`m-0 text-3xl font-bold ${
                bin.battery === null
                  ? 'text-slate-500'
                  : bin.battery < 30
                    ? 'text-rose-600'
                    : 'text-emerald-600'
              }`}
            >
              {bin.battery !== null ? `${bin.battery}%` : t('common.na')}
            </p>
            <p className="m-0 mt-1 text-xs font-semibold text-slate-500">
              {t(batteryLabelKey)}
            </p>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
            <Battery className="h-3.5 w-3.5" />
            {bin.battery !== null
              ? t('binDetails.fromLastReading')
              : t('binDetails.noBatteryTelemetry')}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-[#1E293B]">
          <p className="m-0 text-[10px] font-semibold uppercase text-slate-400">
            {t('binDetails.thresholds')}
          </p>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">{t('common.warning')}</span>
              <span className="font-bold text-amber-600">
                {raw.warningThreshold}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{t('binDetails.criticalFull')}</span>
              <span className="font-bold text-rose-600">
                {raw.criticalThreshold}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{t('binDetails.depth')}</span>
              <span className="font-semibold">
                {raw.binDepthCm ?? '—'} cm
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Location + Hardware */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-[#1E293B]">
          <h3 className="m-0 mb-3 text-sm font-bold text-slate-800 dark:text-slate-100">
            {t('binDetails.location')}
          </h3>
          <div className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
            <MapPin className="h-4 w-4 shrink-0 text-emerald-600" />
            <div>
              <p className="m-0 font-semibold">{bin.location}</p>
              {bin.latitude != null && bin.longitude != null && (
                <p className="m-0 mt-1 text-slate-400">
                  {bin.latitude.toFixed(5)}, {bin.longitude.toFixed(5)}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-[#1E293B]">
          <h3 className="m-0 mb-3 text-sm font-bold text-slate-800 dark:text-slate-100">
            {t('binDetails.hardware')}
          </h3>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="m-0 text-slate-400">{t('binDetails.deviceEui')}</p>
              <p className="m-0 break-all font-mono font-semibold text-slate-800 dark:text-slate-100">
                {raw.deviceEui}
              </p>
            </div>
            <div>
              <p className="m-0 text-slate-400">{t('binDetails.binId')}</p>
              <p className="m-0 break-all font-mono text-[11px] font-semibold text-slate-800 dark:text-slate-100">
                {raw.id}
              </p>
            </div>
            <div>
              <p className="m-0 text-slate-400">{t('binDetails.created')}</p>
              <p className="m-0 font-semibold text-slate-800 dark:text-slate-100">
                {new Date(raw.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className="m-0 text-slate-400">{t('binDetails.lastUpdated')}</p>
              <p className="m-0 font-semibold text-slate-800 dark:text-slate-100">
                {bin.lastUpdated}
              </p>
            </div>
          </div>
        </div>
      </div>

      {raw.status === null && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-800/40">
          {t('binDetails.sensorNotAvailable')}
        </div>
      )}
    </div>
  );
};
