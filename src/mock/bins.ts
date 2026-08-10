export type BinStatus = 'available' | 'warning' | 'full' | 'offline';

export interface Bin {
  id: string;
  location: string;
  status: BinStatus;
  fill: number | null;
  battery: number;
  lastUpdated: string;
  actionRequired?: boolean;
  position?: [number, number];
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
    position: [11.5696, 104.921],
  },
  {
    id: 'BIN-SR-9011',
    location: 'Siem Reap Pub Street',
    status: 'warning',
    fill: 78,
    battery: 42,
    lastUpdated: '15m ago',
    position: [13.3668, 103.8420],
  },
  {
    id: 'BIN-BT-4432',
    location: 'Battambang Riverside',
    status: 'available',
    fill: 12,
    battery: 95,
    lastUpdated: '1h ago',
    position: [13.0975, 103.2030],
  },
  {
    id: 'BIN-KC-0088',
    location: 'Kampong Cham Market',
    status: 'offline',
    fill: null,
    battery: 0,
    lastUpdated: '2d ago',
    position: [11.9833, 105.1181],
  },
  {
    id: 'BIN-PP-3341',
    location: 'Olympic Stadium',
    status: 'available',
    fill: 28,
    battery: 76,
    lastUpdated: '8m ago',
    position: [11.5580, 104.9100],
  },
  {
    id: 'BIN-PP-1190',
    location: 'Wat Phnom Area',
    status: 'warning',
    fill: 81,
    battery: 55,
    lastUpdated: '22m ago',
    position: [11.5715, 104.9160],
  },
  {
    id: 'BIN-SR-2204',
    location: 'Angkor Night Market',
    status: 'full',
    fill: 97,
    battery: 63,
    lastUpdated: '5m ago',
    actionRequired: true,
    position: [13.35612, 103.85213],
  },
  {
    id: 'BIN-BT-7712',
    location: 'Battambang University',
    status: 'available',
    fill: 9,
    battery: 91,
    lastUpdated: '45m ago',
    position: [13.1000, 103.1970],
  },
];