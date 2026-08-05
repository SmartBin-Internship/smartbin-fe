import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  MapPin, Battery, AlertTriangle, 
  Wrench, Truck, Thermometer 
} from 'lucide-react';
import { mockBins } from '../../../mock/bins';
import { 
  mockBinDetails, 
  fillHistory, 
  sensorReadings, 
  alertHistory 
} from '../../../mock/binDetails';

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
    message: 'Device is offline. Check connectivity or battery.',
  },
};

export const BinDetailsPage: React.FC = () => {
  const { id } = useParams();

  
  const foundBin = mockBins.find((b) => b.id === id);

  if (!foundBin) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-slate-500 dark:text-slate-400 m-0">Bin not found</p>
        <Link to="/owner/bins" className="mt-3 text-sm font-semibold text-emerald-600 hover:underline">
          ← Back to My Bins
        </Link>
      </div>
    );
  }

  const bin = {
    ...mockBinDetails,
    id: foundBin.id,
    name: foundBin.location,
    status: foundBin.status,
    fill: foundBin.fill ?? 0,
    battery: foundBin.battery,
    lastUpdated: foundBin.lastUpdated,
    location: foundBin.location,
  };

  const cfg = statusConfig[bin.status];

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
            <Link to="/owner/bins" className="hover:text-emerald-600">My Bins</Link>
            <span>/</span>
            <span className="text-slate-800 dark:text-slate-200">{bin.id}</span>
          </div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100 m-0 sm:text-xl">
            {bin.id} — {bin.name}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className={`rounded-lg px-3 py-1.5 text-xs font-bold ${cfg.badge}`}>
            STATUS: {cfg.label}
          </span>
          <button className="flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 border-none cursor-pointer">
            <Truck className="h-3.5 w-3.5" /> Request Collection
          </button>
          <button className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-600 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 bg-transparent cursor-pointer">
            <Wrench className="h-3.5 w-3.5" /> Report Maintenance
          </button>
        </div>
      </div>

      {/* Alert Banner */}
      <div className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${cfg.banner}`}>
        <AlertTriangle className={`h-4 w-4 shrink-0 ${cfg.bannerText}`} />
        <p className={`text-xs m-0 ${cfg.bannerText}`}>{cfg.message}</p>
        <span className="ml-auto text-[10px] text-slate-500 whitespace-nowrap">
          Last updated {bin.lastUpdated}
        </span>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Fill Level */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] p-5">
          <p className="text-[10px] font-semibold text-slate-400 uppercase m-0">Current Fill Level</p>
          <div className="mt-4 flex items-center justify-center">
            <div className={`relative flex h-28 w-28 items-center justify-center rounded-full border-[6px] ${cfg.border}`}>
              <div className="text-center">
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 m-0">
                  {bin.status === 'offline' ? 'N/A' : `${bin.fill}%`}
                </p>
                <p className="text-[10px] text-slate-400 m-0">TOTAL CAPACITY</p>
              </div>
            </div>
          </div>
          <p className="mt-3 text-center text-[11px] text-slate-500 m-0">
            Last update: {bin.lastUpdated}
          </p>
        </div>

        {/* Fill History */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] p-5">
          <p className="text-[10px] font-semibold text-slate-400 uppercase m-0">Fill Level History (7 Days)</p>
          <div className="mt-6 flex items-end justify-between gap-1.5 h-28">
            {fillHistory.map((d) => (
              <div key={d.day} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className={`w-full rounded-t-md ${
                    d.value >= 90 ? 'bg-rose-500' : d.value >= 70 ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{ height: `${d.value}%` }}
                />
                <span className="text-[10px] text-slate-400">{d.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Battery */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] p-5">
          <p className="text-[10px] font-semibold text-slate-400 uppercase m-0">Battery Health</p>
          <div className="mt-4">
            <p className={`text-3xl font-bold m-0 ${bin.battery < 30 ? 'text-rose-600' : 'text-emerald-600 dark:text-emerald-400'}`}>
              {bin.battery}%
            </p>
            <p className={`text-xs font-semibold m-0 mt-1 ${bin.battery < 30 ? 'text-rose-600' : 'text-emerald-600 dark:text-emerald-400'}`}>
              {bin.battery < 30 ? 'LOW' : bin.battery < 60 ? 'FAIR' : 'EXCELLENT'}
            </p>
          </div>
          <div className="mt-4 space-y-2 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <Thermometer className="h-3.5 w-3.5" />
              Internal Temp: {bin.temperature}°C
            </div>
            <div className="flex items-center gap-2">
              <Battery className="h-3.5 w-3.5" />
              Humidity: {bin.humidity}%
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          {/* Location */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 m-0">Bin Location</h3>
              <button className="text-xs text-emerald-600 font-semibold bg-transparent border-none cursor-pointer">
                Directions
              </button>
            </div>
            <div className="h-40 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs text-slate-400">
              <MapPin className="h-4 w-4 mr-1" /> {bin.location}
            </div>
          </div>

          {/* Hardware */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] p-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 m-0 mb-3">Hardware Details</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-slate-400 m-0">Serial Number</p>
                <p className="font-semibold text-slate-800 dark:text-slate-100 m-0">{bin.serial}</p>
              </div>
              <div>
                <p className="text-slate-400 m-0">Installation Date</p>
                <p className="font-semibold text-slate-800 dark:text-slate-100 m-0">{bin.installed}</p>
              </div>
              <div>
                <p className="text-slate-400 m-0">Firmware Version</p>
                <p className="font-semibold text-slate-800 dark:text-slate-100 m-0">{bin.firmware}</p>
              </div>
              <div>
                <p className="text-slate-400 m-0">Model Type</p>
                <p className="font-semibold text-slate-800 dark:text-slate-100 m-0">{bin.model}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {/* Sensor Readings */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] p-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 m-0 mb-3">Recent Sensor Readings</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-slate-400">
                    <th className="pb-2 text-left font-medium">Timestamp</th>
                    <th className="pb-2 text-left font-medium">Fill</th>
                    <th className="pb-2 text-left font-medium">Temp</th>
                    <th className="pb-2 text-left font-medium">Battery</th>
                    <th className="pb-2 text-left font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {sensorReadings.map((r, i) => (
                    <tr key={i}>
                      <td className="py-2 text-slate-600 dark:text-slate-300">{r.time}</td>
                      <td className="py-2 font-semibold">{r.fill}%</td>
                      <td className="py-2">{r.temp}°C</td>
                      <td className="py-2">{r.battery}%</td>
                      <td className="py-2">
                        <span className={`text-[10px] font-bold ${r.status === 'CRITICAL' ? 'text-rose-600' : 'text-amber-600'}`}>
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Alert History */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 m-0">Alert & Maintenance History</h3>
              <button className="text-xs text-emerald-600 font-semibold bg-transparent border-none cursor-pointer">
                View All
              </button>
            </div>
            <div className="space-y-3">
              {alertHistory.map((a, i) => (
                <div key={i} className="flex items-start justify-between text-xs">
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-slate-100 m-0">{a.date}</p>
                    <p className="text-slate-500 m-0 mt-0.5">{a.issue}</p>
                  </div>
                  <div className="text-right">
                    <span className="rounded bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 text-[10px] font-bold">
                      {a.type}
                    </span>
                    <p className="text-slate-400 m-0 mt-1">{a.by}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};