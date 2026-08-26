export type AlertType =
  | "bin_warning"
  | "bin_full"
  | "bin_offline"
  | "battery_low"
  | "sensor_fault"
  | "damage_reported";

export interface Alert {
  id: string;
  binId: string;
  type: AlertType;
  message: string;
  isResolved: boolean;
  triggeredAt: string;
  resolvedAt: string | null;
  bin?: {
    id: string;
    name: string;
  };
}
