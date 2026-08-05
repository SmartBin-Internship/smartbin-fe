export type BinStatus = 'available' | 'warning' | 'full' | 'offline';

export interface Bin {
  id: string;
  location: string;
  status: BinStatus;
  fill: number | null;
  battery: number;
  lastUpdated: string;
  actionRequired?: boolean;
}

export const mockBins: Bin[] = [
  {
    id: 'BIN-PP-7729',
    location: 'Central Market, Phnom Penh',
    status: 'full',
    fill: 94,
    battery: 88,
    lastUpdated: '2m ago',
    actionRequired: true,
  },
  {
    id: 'BIN-SR-9011',
    location: 'Siem Reap Pub Street',
    status: 'warning',
    fill: 78,
    battery: 42,
    lastUpdated: '15m ago',
  },
  {
    id: 'BIN-BT-4432',
    location: 'Battambang Riverside',
    status: 'available',
    fill: 12,
    battery: 95,
    lastUpdated: '1h ago',
  },
  {
    id: 'BIN-KC-0088',
    location: 'Kampong Cham Market',
    status: 'offline',
    fill: null,
    battery: 0,
    lastUpdated: '2d ago',
  },
  {
    id: 'BIN-PP-3341',
    location: 'Olympic Stadium',
    status: 'available',
    fill: 28,
    battery: 76,
    lastUpdated: '8m ago',
  },
  {
    id: 'BIN-PP-1190',
    location: 'Wat Phnom Area',
    status: 'warning',
    fill: 81,
    battery: 55,
    lastUpdated: '22m ago',
  },
  {
    id: 'BIN-SR-2204',
    location: 'Angkor Night Market',
    status: 'full',
    fill: 97,
    battery: 63,
    lastUpdated: '5m ago',
    actionRequired: true,
  },
  {
    id: 'BIN-BT-7712',
    location: 'Battambang University',
    status: 'available',
    fill: 9,
    battery: 91,
    lastUpdated: '45m ago',
  },
];