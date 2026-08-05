import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutGrid, List, Eye, Wrench, 
  Battery, Clock, MapPin, AlertTriangle 
} from 'lucide-react';
import { mockBins, type BinStatus } from '../../../mock/bins';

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
  const [view, setView] = useState<'grid' | 'table'>('grid');
  const [filter, setFilter] = useState<'all' | BinStatus>('all');

  const filteredBins = filter === 'all' 
    ? mockBins 
    : mockBins.filter(b => b.status === filter);

  const counts = {
    all: 124,
    available: 82,
    warning: 14,
    full: 21,
    offline: 7,
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100 m-0 sm:text-xl">My Bins</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 m-0 mt-1">
            Real-time status and telemetry for your fleet in Cambodia
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] p-1">
          <button
            onClick={() => setView('grid')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              view === 'grid' ? 'bg-emerald-700 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" /> Grid
          </button>
          <button
            onClick={() => setView('table')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              view === 'table' ? 'bg-emerald-700 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            <List className="h-3.5 w-3.5" /> Table
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['all', 'available', 'warning', 'full', 'offline'] as const).map((key) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition border-none cursor-pointer ${
              filter === key
                ? 'bg-emerald-700 text-white'
                : 'bg-white dark:bg-[#1E293B] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
            }`}
          >
            {key === 'all' ? 'All' : key.charAt(0).toUpperCase() + key.slice(1)} ({counts[key]})
          </button>
        ))}
      </div>

      {view === 'grid' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {filteredBins.map((bin) => {
            const cfg = statusConfig[bin.status];
            return (
              <div key={bin.id} className={`relative rounded-2xl border ${cfg.border} bg-white dark:bg-[#1E293B] p-4 shadow-sm`}>
                {bin.actionRequired && (
                  <div className="absolute -top-2.5 left-3 rounded-md bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" /> ACTION REQUIRED
                  </div>
                )}

                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100 m-0">{bin.id}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 m-0">
                      <MapPin className="h-3 w-3" /> {bin.location}
                    </p>
                  </div>
                  <span className={`rounded-md px-2 py-0.5 text-[9px] font-bold ${cfg.bg} ${cfg.text}`}>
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
                      <div className={`h-full rounded-full ${cfg.bar}`} style={{ width: `${bin.fill}%` }} />
                    )}
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1"><Battery className="h-3.5 w-3.5" />{bin.battery}%</span>
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{bin.lastUpdated}</span>
                </div>

                <div className="mt-4 flex gap-2">
                  <button 
                    onClick={() => navigate(`/owner/bins/${bin.id}`)}
                    className="flex-1 rounded-lg border border-slate-200 dark:border-slate-600 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer bg-transparent"
                  >
                    View Details
                  </button>
                  <button className="flex-1 rounded-lg border border-rose-200 dark:border-rose-800 py-1.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition cursor-pointer bg-transparent">
                    Report Maintenance
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {view === 'table' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Device ID</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Location</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Status</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Fill Level</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Battery</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Last Updated</th>
                  <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {filteredBins.map((bin) => {
                  const cfg = statusConfig[bin.status];
                  return (
                    <tr key={bin.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                      <td className="px-4 py-3 font-mono font-semibold text-slate-800 dark:text-slate-100">{bin.id}</td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{bin.location}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${cfg.bg} ${cfg.text}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${cfg.bar}`} />
                          {cfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-100">
                        {bin.fill !== null ? `${bin.fill}%` : 'N/A'}
                      </td>
                      <td className={`px-4 py-3 font-semibold ${bin.battery < 30 ? 'text-rose-600' : 'text-slate-800 dark:text-slate-100'}`}>
                        {bin.battery}%
                      </td>
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{bin.lastUpdated}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => navigate(`/owner/bins/${bin.id}`)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer bg-transparent border-none"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer bg-transparent border-none">
                            <Wrench className="h-4 w-4" />
                          </button>
                        </div>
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