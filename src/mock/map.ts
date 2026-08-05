export type MapBinStatus = 'available' | 'warning' | 'full' | 'offline';

export interface MapBin {
  id: string;
  name: string;
  position: [number, number];
  status: MapBinStatus;
  fill: number;
}

export const mockMapBins: MapBin[] = [
  { id: 'BIN-PP-7729', name: 'Central Market, Phnom Penh', position: [11.5696, 104.9210], status: 'full', fill: 94 },
  { id: 'BIN-SR-9011', name: 'Siem Reap Pub Street', position: [11.5760, 104.9180], status: 'warning', fill: 78 },
  { id: 'BIN-BT-4432', name: 'Battambang Riverside', position: [11.5620, 104.9310], status: 'available', fill: 12 },
  { id: 'BIN-KC-0088', name: 'Kampong Cham Market', position: [11.5580, 104.9100], status: 'offline', fill: 0 },
  { id: 'BIN-PP-3341', name: 'Olympic Stadium', position: [11.5450, 104.9200], status: 'available', fill: 28 },
  { id: 'BIN-PP-1190', name: 'Wat Phnom Area', position: [11.5480, 104.9250], status: 'warning', fill: 81 },
  { id: 'BIN-SR-2204', name: 'Angkor Night Market', position: [11.5565, 104.9282], status: 'full', fill: 97 },
  { id: 'BIN-BT-7712', name: 'Battambang University', position: [11.5630, 104.9315], status: 'available', fill: 9 },
];