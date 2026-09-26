import React from "react";
import { Clock, Route, Ruler } from "lucide-react";

interface RouteStatsChipProps {
  stops: number;
  km: number;
  minutes: number;
}

export const RouteStatsChip: React.FC<RouteStatsChipProps> = ({
  stops,
  km,
  minutes,
}) => {
  return (
    <div className="absolute right-3 top-3 z-[500] flex flex-wrap items-center gap-2 rounded-xl bg-white/95 px-3 py-2 text-[11px] font-semibold text-slate-700 shadow-md backdrop-blur-sm dark:bg-[#1E293B]/95 dark:text-slate-200">
      <span className="flex items-center gap-1.5">
        <Route className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
        {stops} stops
      </span>
      <span className="h-3 w-px bg-slate-200 dark:bg-slate-600" />
      <span className="flex items-center gap-1.5">
        <Ruler className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
        {km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`}
      </span>
      <span className="h-3 w-px bg-slate-200 dark:bg-slate-600" />
      <span className="flex items-center gap-1.5">
        <Clock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
        ~{minutes} min
      </span>
    </div>
  );
};
