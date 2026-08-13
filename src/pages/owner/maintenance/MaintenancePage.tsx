import React from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Eye } from 'lucide-react';
import { mockTickets } from '../../../mock/maintenance';

//  Map issue types to translation keys
const issueTypeMap: Record<string, string> = {
  'Sensor Malfunction': 'maintenance.issues.sensorMalfunction',
  'Bin Full': 'maintenance.issues.binFull',
  'Hardware Failure': 'maintenance.issues.hardwareFailure',
  'Network Error': 'maintenance.issues.networkError',
  'Mechanical Issue': 'maintenance.issues.mechanicalIssue',
};

const statusConfig = {
  open: { label: 'open', color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-900/30' },
  in_progress: { label: 'inProgress', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/30' },
  resolved: { label: 'resolved', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/30' },
};

export const MaintenancePage: React.FC = () => {
  const { t, i18n } = useTranslation();

  // Format date with locale using native JS
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const language = i18n.language;
    
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    };
    
    return date.toLocaleDateString(language, options);
  };

  // Format relative time using native JS
  const formatRelativeTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    const diffMonths = Math.floor(diffDays / 30);
    const diffYears = Math.floor(diffDays / 365);

    const ago = t('common.ago') || 'ago';

    if (diffMins < 1) {
      return t('common.justNow') || 'Just now';
    } else if (diffMins < 60) {
      return `${diffMins}m ${ago}`;
    } else if (diffHours < 24) {
      return `${diffHours}h ${ago}`;
    } else if (diffDays < 7) {
      return `${diffDays}d ${ago}`;
    } else if (diffDays < 30) {
      const weeks = Math.floor(diffDays / 7);
      return `${weeks}w ${ago}`;
    } else if (diffMonths < 12) {
      return `${diffMonths}mo ${ago}`;
    } else {
      return `${diffYears}y ${ago}`;
    }
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100 m-0 sm:text-xl">
            {t('maintenance.title')}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 m-0 mt-1">
            {t('maintenance.subtitle')}
          </p>
        </div>
        <button className="flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 border-none cursor-pointer">
          <Plus className="h-3.5 w-3.5" /> {t('maintenance.reportIssue')}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-rose-100 dark:border-rose-900/40 bg-rose-50/40 dark:bg-rose-900/10 p-4">
          <p className="text-[10px] font-semibold text-rose-600 dark:text-rose-400 uppercase m-0">
            {t('maintenance.openTickets')}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 m-0">14</p>
        </div>
        <div className="rounded-2xl border border-amber-100 dark:border-amber-900/40 bg-amber-50/40 dark:bg-amber-900/10 p-4">
          <p className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 uppercase m-0">
            {t('maintenance.activeRepairs')}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 m-0">08</p>
        </div>
        <div className="rounded-2xl border border-emerald-100 dark:border-emerald-900/40 bg-emerald-50/40 dark:bg-emerald-900/10 p-4">
          <p className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase m-0">
            {t('maintenance.resolved24h')}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 m-0">42</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] p-4">
          <p className="text-[10px] font-semibold text-slate-500 uppercase m-0">
            {t('maintenance.avgResponse')}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 m-0">3.2h</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B]">
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 m-0">
            {t('maintenance.recentLogs')}
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/50">
              <tr>
                <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">
                  {t('maintenance.table.id')}
                </th>
                <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">
                  {t('maintenance.table.binLocation')}
                </th>
                <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">
                  {t('maintenance.table.issueType')}
                </th>
                <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">
                  {t('maintenance.table.date')}
                </th>
                <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">
                  {t('maintenance.table.status')}
                </th>
                <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">
                  {t('maintenance.table.lastUpdate')}
                </th>
                <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">
                  {t('maintenance.table.action')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {mockTickets.map(ticket => {
                const cfg = statusConfig[ticket.status];
                // Translate issue type
                const issueTranslationKey = issueTypeMap[ticket.issue] || ticket.issue;
                const translatedIssue = t(issueTranslationKey);
                // Format date with locale
                const formattedDate = formatDate(ticket.date);
                // Format relative time
                const formattedLastUpdate = formatRelativeTime(ticket.lastUpdate);

                return (
                  <tr key={ticket.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-mono font-semibold text-slate-800 dark:text-slate-100">
                      {ticket.id}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-800 dark:text-slate-100 m-0">
                        {ticket.binId}
                      </p>
                      <p className="text-[11px] text-slate-400 m-0">
                        {ticket.location}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {translatedIssue}
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                      {formattedDate}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${cfg.bg} ${cfg.color}`}>
                        {t(`maintenance.status.${cfg.label}`)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                      {formattedLastUpdate}
                    </td>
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