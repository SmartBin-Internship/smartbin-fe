export type AlertType =
  | "bin_warning"
  | "bin_full"
  | "bin_collected"
  | "bin_offline"
  | "battery_low"
  | "sensor_fault"
  | "damage_reported"
  | "maintenance_requested"
  | "maintenance_updated";

export type AlertSeverity = "low" | "medium" | "high" | "critical";

export interface Alert {
  id: string;
  binId: string;
  type: AlertType;
  severity?: AlertSeverity;
  message: string;
  isResolved: boolean;
  triggeredAt: string;
  resolvedAt: string | null;
  resolutionNotes?: string | null;
  resolvedBy?: string | null;
  bin?: {
    id: string;
    name: string;
    locationName?: string | null;
  };
}
