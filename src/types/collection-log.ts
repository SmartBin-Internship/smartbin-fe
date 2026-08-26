export interface CollectorInfo {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
}

export interface BinInfo {
  id: string;
  name: string;
  locationName?: string | null;
}

export interface CollectionLog {
  id: string;
  binId: string;
  collectorId?: string | null;
  fillLevelBefore: number;
  paidAmount?: number | null;
  notes?: string | null;
  collectedAt: string;
  bin: BinInfo;
  collector: CollectorInfo | null;
}
