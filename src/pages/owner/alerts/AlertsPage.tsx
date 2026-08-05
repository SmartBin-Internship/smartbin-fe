import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockAlerts } from '../../../mock/alerts';

const typeConfig = {
  critical: { label: 'CRITICAL', color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-900/20', border: 'border-rose-200 dark:border-rose-800' },
  warning: { label: 'WARNING', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-200 dark:border-amber-800' },
  offline: { label: 'OFFLINE', color: 'text-slate-600 dark:text-slate-300', bg: 'bg-slate-50 dark:bg-slate-800/50', border: 'border-slate-200 dark:border-slate-700' },
  info: { label: 'INFO', color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/20', border: 'border-blue-200 dark:border-blue-800' },
};

export const AlertsPage: React.FC = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'all' | 'unread' | 'critical' | 'offline'>('all');

  const filtered = mockAlerts.filter(a => {
    if (filter === 'unread') return !a.isRead;
    if (filter === 'critical') return a.type === 'critical';
    if (filter === 'offline') return a.type === 'offline';
    return true;
  });

  return (
    <div className="space-y-6 text-left">
      <div>
        <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100 m-0 sm:text-xl">Alert Center</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 m-0 mt-1">Real-time alerts from your smart bin network</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-rose-100 dark:border-rose-900/40 bg-rose-50/50 dark:bg-rose-900/10 p-4">
          <p className="text-[10px] font-semibold text-rose-600 dark:text-rose-400 uppercase m-0">Unresolved</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 m-0">12</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] p-4">
          <p className="text-[10px] font-semibold text-slate-500 uppercase m-0">Bins Offline</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 m-0">04</p>
        </div>
        <div className="rounded-2xl border border-amber-100 dark:border-amber-900/40 bg-amber-50/50 dark:bg-amber-900/10 p-4">
          <p className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 uppercase m-0">Near Full</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 m-0">28</p>
        </div>
        <div className="rounded-2xl border border-emerald-100 dark:border-emerald-900/40 bg-emerald-50/50 dark:bg-emerald-900/10 p-4">
          <p className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase m-0">Avg Response</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 m-0">42m</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['all', 'unread', 'critical', 'offline'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border-none cursor-pointer transition ${
              filter === f ? 'bg-emerald-700 text-white' : 'bg-white dark:bg-[#1E293B] text-slate-600 dark:text-slate-300'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map(alert => {
          const cfg = typeConfig[alert.type];
          return (
            <div key={alert.id} className={`rounded-2xl border ${cfg.border} ${cfg.bg} p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-[10px] font-bold uppercase ${cfg.color}`}>{cfg.label}</span>
                  <span className="text-[10px] text-slate-400">{alert.time}</span>
                </div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100 m-0">{alert.binId} — {alert.title}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 m-0 mt-0.5">{alert.message}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button className="rounded-lg border border-slate-200 dark:border-slate-600 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 cursor-pointer">
                  Mark as Read
                </button>
                <button
                  onClick={() => navigate(`/owner/bins/${alert.binId}`)}
                  className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 border-none cursor-pointer"
                >
                  View Bin
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};