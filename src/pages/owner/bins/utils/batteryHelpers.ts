export function batteryTextColor(battery: number | null): string {
  if (battery === null) return "text-slate-500";
  if (battery >= 60) return "text-emerald-600 dark:text-emerald-400";
  if (battery >= 30) return "text-amber-600 dark:text-amber-400";
  return "text-rose-600 dark:text-rose-400";
}
