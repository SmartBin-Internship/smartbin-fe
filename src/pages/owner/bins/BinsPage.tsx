import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  LayoutGrid,
  List,
  Eye,
  Battery,
  Clock,
  MapPin,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import { binService } from '../../../services/bin.service';
import type { BinCard, BinStatusType } from '../../../types/bin';

const statusConfig = {
  available: {
    label: 'AVAILABLE',
    bg: 'bg-emerald-100 dark:bg-emerald-900/40',
    text: 'text-emerald-700 dark:text-emerald-400',
    bar: 'bg-emerald-500',
    border: 'border-emerald-200 dark:border-emerald-800',
  },
  warning: {
    label: 'WARNING',
    bg: 'bg-amber-100 dark:bg-amber-900/40',
    text: 'text-amber-700 dark:text-amber-400',
    bar: 'bg-amber-500',
    border: 'border-amber-200 dark:border-amber-800',
  },
  full: {
    label: 'FULL',
    bg: 'bg-rose-100 dark:bg-rose-900/40',
    text: 'text-rose-700 dark:text-rose-400',
    bar: 'bg-rose-600',
    border: 'border-rose-200 dark:border-rose-800',
  },
  offline: {
    label: 'OFFLINE',
    bg: 'bg-slate-200 dark:bg-slate-700',
    text: 'text-slate-600 dark:text-slate-300',
    bar: 'bg-slate-400',
    border: 'border-slate-200 dark:border-slate-700',
  },
};

export const BinsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const textQuery = (searchParams.get('q') || '').trim().toLowerCase();

  const [view, setView] = useState<'grid' | 'table'>('grid');
  const [filter, setFilter] = useState<'all' | BinStatusType>('all');
  const [bins, setBins] = useState<BinCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await binService.getCards();
        setBins(data);
      } catch (err: any) {
        setError(err.message || 'Failed to load bins');
        setBins([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = bins.filter((b) => {
    const statusOk = filter === 'all' || b.status === filter;
    const textOk =
      !textQuery ||
      b.name.toLowerCase().includes(textQuery) ||
      b.location.toLowerCase().includes(textQuery);
    return statusOk && textOk;
  });

  const counts = {
    all: bins.length,
    available: bins.filter((b) => b.status === 'available').length,
    warning: bins.filter((b) => b.status === 'warning').length,
    full: bins.filter((b) => b.status === 'full').length,
    offline: bins.filter((b) => b.status === 'offline').length,
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center gap-2 text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading bins...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-900/20 dark:text-rose-300">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="m-0 text-lg font-bold text-slate-900 dark:text-slate-100 sm:text-xl">
            My Bins
          </h1>
          <p className="m-0 mt-1 text-xs text-slate-500 dark:text-slate-400">
            Real-time status of your assigned smart bins
            {textQuery ? (
              <span className="ml-1 text-emerald-600">
                · filtered by “{searchParams.get('q')}”
              </span>
            ) : null}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-[#1E293B]">
          <button
            onClick={() => setView('grid')}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg border-none px-3 py-1.5 text-xs font-semibold transition ${
              view === 'grid'
                ? 'bg-emerald-700 text-white'
                : 'bg-transparent text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" /> Grid
          </button>
          <button
            onClick={() => setView('table')}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg border-none px-3 py-1.5 text-xs font-semibold transition ${
              view === 'table'
                ? 'bg-emerald-700 text-white'
                : 'bg-transparent text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <List className="h-3.5 w-3.5" /> Table
          </button>
        </div>
      </div>

      {/* Status filters */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'available', 'warning', 'full', 'offline'] as const).map(
          (key) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`cursor-pointer rounded-full border-none px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === key
                  ? 'bg-emerald-700 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-[#1E293B] dark:text-slate-300'
              }`}
            >
              {key === 'all'
                ? 'All'
                : key.charAt(0).toUpperCase() + key.slice(1)}{' '}
              ({counts[key]})
            </button>
          ),
        )}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 py-16 text-center text-sm text-slate-500 dark:border-slate-700">
          No bins found
          {filter !== 'all' ? ` with status “${filter}”` : ''}
          {textQuery ? ` matching “${searchParams.get('q')}”` : ''}.
        </div>
      )}

      {/* Grid */}
      {view === 'grid' && filtered.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {filtered.map((bin) => {
            const cfg = statusConfig[bin.status];
            return (
              <div
                key={bin.id}
                className={`relative rounded-2xl border ${cfg.border} bg-white p-4 shadow-sm dark:bg-[#1E293B]`}
              >
                {bin.actionRequired && (
                  <div className="absolute -top-2.5 left-3 flex items-center gap-1 rounded-md bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">
                    <AlertTriangle className="h-3 w-3" /> ACTION REQUIRED
                  </div>
                )}

                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="m-0 truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                      {bin.name}
                    </p>
                    <p className="m-0 mt-0.5 flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span className="truncate">{bin.location}</span>
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-md px-2 py-0.5 text-[9px] font-bold ${cfg.bg} ${cfg.text}`}
                  >
                    {cfg.label}
                  </span>
                </div>

                <div className="mt-4">
                  <div className="flex justify-between text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    <span>FILL LEVEL</span>
                    <span>{bin.fill !== null ? `${bin.fill}%` : 'N/A'}</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                    {bin.fill !== null && (
                      <div
                        className={`h-full rounded-full ${cfg.bar}`}
                        style={{ width: `${bin.fill}%` }}
                      />
                    )}
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <Battery className="h-3.5 w-3.5" />
                    {bin.battery !== null ? `${bin.battery}%` : 'N/A'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {bin.lastUpdated}
                  </span>
                </div>

                <div className="mt-4">
                  <button
                    onClick={() => navigate(`/owner/bins/${bin.id}`)}
                    className="w-full cursor-pointer rounded-lg border border-slate-200 bg-transparent py-1.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    View Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Table */}
      {view === 'table' && filtered.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-[#1E293B]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3 font-semibold text-slate-500">Name</th>
                  <th className="px-4 py-3 font-semibold text-slate-500">
                    Location
                  </th>
                  <th className="px-4 py-3 font-semibold text-slate-500">
                    Status
                  </th>
                  <th className="px-4 py-3 font-semibold text-slate-500">Fill</th>
                  <th className="px-4 py-3 font-semibold text-slate-500">
                    Battery
                  </th>
                  <th className="px-4 py-3 font-semibold text-slate-500">
                    Updated
                  </th>
                  <th className="px-4 py-3 font-semibold text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {filtered.map((bin) => {
                  const cfg = statusConfig[bin.status];
                  return (
                    <tr
                      key={bin.id}
                      className="transition hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-100">
                        {bin.name}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {bin.location}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${cfg.bg} ${cfg.text}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${cfg.bar}`}
                          />
                          {cfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        {bin.fill !== null ? `${bin.fill}%` : 'N/A'}
                      </td>
                      <td
                        className={`px-4 py-3 font-semibold ${
                          bin.battery !== null && bin.battery < 30
                            ? 'text-rose-600'
                            : ''
                        }`}
                      >
                        {bin.battery !== null ? `${bin.battery}%` : 'N/A'}
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {bin.lastUpdated}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => navigate(`/owner/bins/${bin.id}`)}
                          className="cursor-pointer rounded-lg border-none bg-transparent p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
