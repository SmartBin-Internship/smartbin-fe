import React from 'react';
import { useTranslation } from 'react-i18next';
import { UserPlus, Filter } from 'lucide-react';
import { mockStaff } from '../../../mock/staff';

export const StaffPage: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100 m-0 sm:text-xl">
            {t('staff.title')}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 m-0 mt-1">
            {t('staff.subtitle')}
          </p>
        </div>
        <button className="flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 border-none cursor-pointer">
          <UserPlus className="h-3.5 w-3.5" /> {t('staff.createNewStaff')}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] p-4">
          <p className="text-[10px] font-semibold text-slate-400 uppercase m-0">
            {t('staff.totalStaff')}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 m-0">24</p>
        </div>
        <div className="rounded-2xl border border-emerald-100 dark:border-emerald-900/40 bg-emerald-50/40 dark:bg-emerald-900/10 p-4">
          <p className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase m-0">
            {t('staff.activeCollectors')}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 m-0">18</p>
        </div>
        <div className="rounded-2xl border border-rose-100 dark:border-rose-900/40 bg-rose-50/40 dark:bg-rose-900/10 p-4">
          <p className="text-[10px] font-semibold text-rose-600 dark:text-rose-400 uppercase m-0">
            {t('staff.pendingAlerts')}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 m-0">03</p>
        </div>
        <div className="rounded-2xl border border-amber-100 dark:border-amber-900/40 bg-amber-50/40 dark:bg-amber-900/10 p-4">
          <p className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 uppercase m-0">
            {t('staff.avgResponse')}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 m-0">42m</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B]">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-700">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 m-0">
            {t('staff.teamDirectory')}
          </h3>
          <button className="flex items-center gap-1.5 text-xs text-slate-500 bg-transparent border-none cursor-pointer">
            <Filter className="h-3.5 w-3.5" /> {t('staff.filter')}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/50">
              <tr>
                <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">
                  {t('staff.table.name')}
                </th>
                <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">
                  {t('staff.table.role')}
                </th>
                <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">
                  {t('staff.table.status')}
                </th>
                <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">
                  {t('staff.table.assignedArea')}
                </th>
                <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">
                  {t('staff.table.lastActive')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {mockStaff.map(s => (
                <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                        {s.initials}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-100 m-0">{s.name}</p>
                        <p className="text-[11px] text-slate-400 m-0">{s.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-slate-100 dark:bg-slate-700 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                      {s.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${s.status === 'Active' ? 'text-emerald-600' : 'text-slate-400'}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${s.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                      {s.status === 'Active' ? t('staff.status.active') : t('staff.status.inactive')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{s.area}</td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{s.lastActive}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};