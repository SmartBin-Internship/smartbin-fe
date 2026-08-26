export interface CollectionLog {
  id: string;
  binId: string;
  collectorId: string | null;
  fillLevelBefore: number;
  paidAmount: number | null;
  notes: string | null;
  collectedAt: string;
  bin: {
    id: string;
    name: string;
    locationName: string | null;
  };
  collector: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  } | null;
}

export const mockCollectionLogs: CollectionLog[] = [
  {
    id: "550e8400-e29b-41d4-a716-446655440001",
    binId: "bin-001",
    collectorId: "coll-001",
    fillLevelBefore: 92.5,
    paidAmount: 12.5,
    notes: "Bin was slightly overfilled due to event nearby",
    collectedAt: "2026-08-13T08:30:00Z",
    bin: {
      id: "bin-001",
      name: "Bin #101 - Floor 2",
      locationName: "Central Market, Phnom Penh",
    },
    collector: {
      id: "coll-001",
      name: "Sok Dara",
      email: "sok.dara@smartbin.kh",
      phone: "+855 12 345 678",
    },
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440002",
    binId: "bin-002",
    collectorId: "coll-002",
    fillLevelBefore: 85.0,
    paidAmount: 10.0,
    notes: null,
    collectedAt: "2026-08-12T14:15:00Z",
    bin: {
      id: "bin-002",
      name: "Bin #205 - Lobby",
      locationName: "Riverside Park, Phnom Penh",
    },
    collector: {
      id: "coll-002",
      name: "Chan Vireak",
      email: "chan.vireak@smartbin.kh",
      phone: "+855 98 765 432",
    },
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440003",
    binId: "bin-003",
    collectorId: null,
    fillLevelBefore: 78.0,
    paidAmount: null,
    notes: "Collector did not show up; admin will reassign",
    collectedAt: "2026-08-11T09:00:00Z",
    bin: {
      id: "bin-003",
      name: "Bin #310 - Back Alley",
      locationName: "Tuol Kork District",
    },
    collector: null,
  },
];
