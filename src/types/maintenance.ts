export type MaintenanceIssueType = "battery" | "sensor" | "hardware" | "other";
export type MaintenanceStatus = "pending" | "in_progress" | "completed";

export interface MaintenanceBin {
  id: string;
  name: string;
  locationName?: string | null;
}

export interface MaintenanceRequest {
  id: string;
  binId: string;
  reportedBy: string;
  issueType: MaintenanceIssueType;
  description?: string | null;
  status: MaintenanceStatus;
  createdAt: string;
  updatedAt: string;
  bin?: MaintenanceBin | null;
  /** From linked admin resolve on maintenance_requested alert */
  resolutionNotes?: string | null;
  resolvedAt?: string | null;
}

export interface CreateMaintenancePayload {
  binId: string;
  issueType: MaintenanceIssueType;
  description?: string;
}
