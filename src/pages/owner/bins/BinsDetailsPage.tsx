import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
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
    label: 'AVAILABLE',
    badge: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400',
    border: 'border-emerald-500',
    banner: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20',
    bannerText: 'text-emerald-700 dark:text-emerald-300',
    message: 'Bin is operating normally.',
  },
  warning: {
    label: 'WARNING',
    badge: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400',
    border: 'border-amber-500',
    banner: 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20',
    bannerText: 'text-amber-700 dark:text-amber-300',
    message: 'Fill level is high. Schedule collection soon.',
  },
  full: {
    label: 'FULL',
    badge: 'bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-400',
    border: 'border-rose-500',
    banner: 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-900/20',
    bannerText: 'text-rose-700 dark:text-rose-300',
    message: 'Recommended action: Request collection immediately to prevent overflow.',
  },
  offline: {
    label: 'OFFLINE',
    badge: 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300',
    border: 'border-slate-400',
    banner: 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50',
    bannerText: 'text-slate-600 dark:text-slate-300',
    message: 'No sensor data yet, or device is offline.',
  },
};

export const BinDetailsPage: React.FC = () => {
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
        setError(err.message || 'Bin not found');
        setRaw(null);
        setBin(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center gap-2 text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading bin...
      </div>
    );
  }

  if (error || !bin || !raw) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="m-0 text-slate-500 dark:text-slate-400">
          {error || 'Bin not found'}
        </p>
        <Link
          to="/owner/bins"
          className="mt-3 text-sm font-semibold text-emerald-600 hover:underline"
        >
          ← Back to My Bins
        </Link>
      </div>
    );
  }

  const cfg = statusConfig[bin.status];
  const batteryLabel =
    bin.battery === null
      ? 'N/A'
      : bin.battery < 30
        ? 'LOW'
        : bin.battery < 60
          ? 'FAIR'
          : 'GOOD';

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
              <ArrowLeft className="h-3 w-3" /> My Bins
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
          STATUS: {cfg.label}
        </span>
      </div>

      {/* Banner */}
      <div className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${cfg.banner}`}>
        <AlertTriangle className={`h-4 w-4 shrink-0 ${cfg.bannerText}`} />
        <p className={`m-0 text-xs ${cfg.bannerText}`}>{cfg.message}</p>
        <span className="ml-auto whitespace-nowrap text-[10px] text-slate-500">
          Updated {bin.lastUpdated}
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-[#1E293B]">
          <p className="m-0 text-[10px] font-semibold uppercase text-slate-400">
            Current Fill Level
          </p>
          <div className="mt-4 flex items-center justify-center">
            <div
              className={`flex h-28 w-28 items-center justify-center rounded-full border-[6px] ${cfg.border}`}
            >
              <div className="text-center">
                <p className="m-0 text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {bin.fill !== null ? `${bin.fill}%` : 'N/A'}
                </p>
                <p className="m-0 text-[10px] text-slate-400">CAPACITY</p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-[#1E293B]">
          <p className="m-0 text-[10px] font-semibold uppercase text-slate-400">
            Battery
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
              {bin.battery !== null ? `${bin.battery}%` : 'N/A'}
            </p>
            <p className="m-0 mt-1 text-xs font-semibold text-slate-500">
              {batteryLabel}
            </p>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
            <Battery className="h-3.5 w-3.5" />
            {bin.battery !== null
              ? 'From last sensor reading'
              : 'No battery telemetry yet'}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-[#1E293B]">
          <p className="m-0 text-[10px] font-semibold uppercase text-slate-400">
            Thresholds
          </p>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Warning</span>
              <span className="font-bold text-amber-600">
                {raw.warningThreshold}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Critical (Full)</span>
              <span className="font-bold text-rose-600">
                {raw.criticalThreshold}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Depth</span>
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
            Location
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
            Hardware
          </h3>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="m-0 text-slate-400">Device EUI</p>
              <p className="m-0 break-all font-mono font-semibold text-slate-800 dark:text-slate-100">
                {raw.deviceEui}
              </p>
            </div>
            <div>
              <p className="m-0 text-slate-400">Bin ID</p>
              <p className="m-0 break-all font-mono text-[11px] font-semibold text-slate-800 dark:text-slate-100">
                {raw.id}
              </p>
            </div>
            <div>
              <p className="m-0 text-slate-400">Created</p>
              <p className="m-0 font-semibold text-slate-800 dark:text-slate-100">
                {new Date(raw.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className="m-0 text-slate-400">Last Updated</p>
              <p className="m-0 font-semibold text-slate-800 dark:text-slate-100">
                {bin.lastUpdated}
              </p>
            </div>
          </div>
        </div>
      </div>

      {raw.status === null && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-800/40">
          Sensor status is not available yet. Fill level and battery will appear
          when IoT data is received.
        </div>
      )}
    </div>
  );
};
