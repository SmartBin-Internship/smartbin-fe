export interface CollectionLogBin {
  id: string;
  name: string;
  locationName?: string | null;
  district?: string | null;
}

export interface CollectionLogCollector {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
}

export interface CollectionLogOwner {
  id: string;
  name: string;
}

export interface CollectionLog {
  id: string;
  binId: string;
  collectorId?: string | null;
  ownerId?: string | null;
  fillLevelBefore: number | string;
  paidAmount?: number | string | null;
  notes?: string | null;
  idempotencyKey?: string | null;
  collectedAt: string;
  bin?: CollectionLogBin | null;
  collector?: CollectionLogCollector | null;
  owner?: CollectionLogOwner | null;
}
