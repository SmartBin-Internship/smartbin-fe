import React from 'react';
import { Plus, Eye } from 'lucide-react';
import { mockTickets } from '../../../mock/maintenance';

const statusConfig = {
  open: { label: 'Open', color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-900/30' },
  in_progress: { label: 'In Progress', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/30' },
  resolved: { label: 'Resolved', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/30' },
};

export const MaintenancePage: React.FC = () => {
  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100 m-0 sm:text-xl">Maintenance Requests</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 m-0 mt-1">Track and manage repair tickets across Cambodia</p>
        </div>
        <button className="flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 border-none cursor-pointer">
          <Plus className="h-3.5 w-3.5" /> Report Issue
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-rose-100 dark:border-rose-900/40 bg-rose-50/40 dark:bg-rose-900/10 p-4">
          <p className="text-[10px] font-semibold text-rose-600 dark:text-rose-400 uppercase m-0">Open Tickets</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 m-0">14</p>
        </div>
        <div className="rounded-2xl border border-amber-100 dark:border-amber-900/40 bg-amber-50/40 dark:bg-amber-900/10 p-4">
          <p className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 uppercase m-0">Active Repairs</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 m-0">08</p>
        </div>
        <div className="rounded-2xl border border-emerald-100 dark:border-emerald-900/40 bg-emerald-50/40 dark:bg-emerald-900/10 p-4">
          <p className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase m-0">Resolved (24h)</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 m-0">42</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] p-4">
          <p className="text-[10px] font-semibold text-slate-500 uppercase m-0">Avg Response</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 m-0">3.2h</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B]">
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 m-0">Recent Maintenance Logs</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/50">
              <tr>
                <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">ID</th>
                <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Bin / Location</th>
                <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Issue Type</th>
                <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Date</th>
                <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Status</th>
                <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Last Update</th>
                <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {mockTickets.map(t => {
                const cfg = statusConfig[t.status];
                return (
                  <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-mono font-semibold text-slate-800 dark:text-slate-100">{t.id}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-800 dark:text-slate-100 m-0">{t.binId}</p>
                      <p className="text-[11px] text-slate-400 m-0">{t.location}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{t.issue}</td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{t.date}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${cfg.bg} ${cfg.color}`}>
                        {cfg.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{t.lastUpdate}</td>
                    <td className="px-4 py-3">
                      <button className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 bg-transparent border-none cursor-pointer">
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
    </div>
  );
};