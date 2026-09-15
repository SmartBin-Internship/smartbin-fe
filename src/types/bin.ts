export type BinStatusType = "available" | "warning" | "full" | "offline";

export interface BinStatus {
  id?: string;
  binId?: string;
  fillLevelPct: number;
  batteryPct: number | null;
  status: BinStatusType;
  recordedAt: string | null;
  lastCollectedAt?: string | null;
}

export interface SmartBin {
  id: string;
  ownerId: string;
  deviceEui: string;
  name: string;
  locationName: string | null;
  /** Municipal district (e.g. Daun Penh, Toul Kork) — set when admin creates bin */
  district?: string | null;
  latitude: string | number | null;
  longitude: string | number | null;
  binDepthCm: string | number | null;
  warningThreshold: number;
  criticalThreshold: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  status: BinStatus | null;
}

export interface BinCard {
  id: string;
  name: string;
  location: string;
  /** Display district from API */
  district: string | null;
  status: BinStatusType;
  fill: number | null;
  battery: number | null;
  lastUpdated: string;
  actionRequired: boolean;
  latitude: number | null;
  longitude: number | null;
}
