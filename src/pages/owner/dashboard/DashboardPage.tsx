import React from 'react';
import { 
  Trash2, CheckCircle2, AlertTriangle, AlertCircle, 
  WifiOff, ArrowUpRight, Plus, RefreshCw, Battery 
} from 'lucide-react';
import { OSMMap } from '../../../components/map/OSMMap';
import { dashboardStats, needsAttention, recentUpdates } from '../../../mock/dashboard';

export const DashboardPage: React.FC = () => {
  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100 m-0 sm:text-xl">
            My Smart Bins Overview
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 m-0 mt-1">
            Real-time status of your waste management network in Cambodia
          </p>
        </div>
        <div className="flex flex-wrap gap-2 sm:gap-3">
          <button className="flex items-center gap-1.5 rounded-xl bg-emerald-700 dark:bg-emerald-600 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-800 border-none cursor-pointer">
            View My Bins <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
          <button className="flex items-center gap-1.5 rounded-xl bg-blue-50 dark:bg-blue-900/30 px-3 py-2 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-100 border-none cursor-pointer">
            <Plus className="h-3.5 w-3.5" /> Request New Bin
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] p-4">
          <div className="flex items-center justify-between text-slate-400">
            <Trash2 className="h-5 w-5" />
            <span className="text-[10px] font-bold tracking-wider uppercase">Total Bins</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-slate-100 m-0">{dashboardStats.totalBins}</p>
        </div>

        <div className="rounded-2xl border border-emerald-100 dark:border-emerald-800/50 bg-emerald-50/30 dark:bg-emerald-900/20 p-4">
          <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-5 w-5" />
            <span className="text-[10px] font-bold tracking-wider uppercase">Available</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-slate-100 m-0">{dashboardStats.available}</p>
        </div>

        <div className="rounded-2xl border border-amber-100 dark:border-amber-800/50 bg-amber-50/30 dark:bg-amber-900/20 p-4">
          <div className="flex items-center justify-between text-amber-600 dark:text-amber-400">
            <AlertTriangle className="h-5 w-5" />
            <span className="text-[10px] font-bold tracking-wider uppercase">Warning</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-slate-100 m-0">{dashboardStats.warning}</p>
        </div>

        <div className="rounded-2xl border border-rose-100 dark:border-rose-800/50 bg-rose-50/30 dark:bg-rose-900/20 p-4">
          <div className="flex items-center justify-between text-rose-600 dark:text-rose-400">
            <AlertCircle className="h-5 w-5" />
            <span className="text-[10px] font-bold tracking-wider uppercase">Full</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-slate-100 m-0">{dashboardStats.full}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-[#1E293B] p-4">
          <div className="flex items-center justify-between text-slate-400">
            <WifiOff className="h-5 w-5" />
            <span className="text-[10px] font-bold tracking-wider uppercase">Offline</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-slate-100 m-0">{dashboardStats.offline}</p>
        </div>
      </div>

      {/* Map + Needs Attention */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="h-[300px] sm:h-[380px] lg:col-span-2 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700">
          <OSMMap />
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] p-4">
          <div>
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-rose-600 dark:text-rose-400 m-0">
              <span className="h-2 w-2 rounded-full bg-rose-600" /> Needs Attention
            </h3>
            
            <div className="mt-4 space-y-3">
              {needsAttention.map((item) => (
                <div key={item.id} className="rounded-r-xl border-l-4 border-rose-600 bg-rose-50/50 dark:bg-rose-900/20 p-3">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100 m-0">{item.id} — {item.name}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 m-0 mt-0.5">{item.message}</p>
                  <span className="mt-1 inline-block text-[10px] font-mono font-bold uppercase text-rose-600 dark:text-rose-400">
                    {item.type} • {item.time}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button className="mt-4 w-full rounded-xl bg-blue-600 dark:bg-blue-500 py-2.5 text-xs font-semibold text-white border-none cursor-pointer">
            View All Alerts
          </button>
        </div>
      </div>

      {/* Recent Updates */}
      <div>
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 m-0 mb-3">Recent Performance Updates</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {recentUpdates.map((item) => (
            <div key={item.id} className="flex items-center gap-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] p-4">
              <div className={`rounded-xl p-2.5 ${
                item.type === 'success' ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600' :
                item.type === 'warning' ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-600' :
                'bg-blue-50 dark:bg-blue-900/30 text-blue-600'
              }`}>
                {item.type === 'warning' ? <Battery className="h-5 w-5" /> : <RefreshCw className="h-5 w-5" />}
              </div>
              <div>
                <p className="text-[10px] font-semibold text-slate-400 m-0">{item.title}</p>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-100 m-0">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};