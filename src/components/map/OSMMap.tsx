import React from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  ZoomControl,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Create colored markers
const createIcon = (color: string) => {
  return L.divIcon({
    className: "",
    html: `
      <div style="
        background-color: ${color};
        width: 18px;
        height: 18px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 2px 6px rgba(0,0,0,0.4);
      "></div>
    `,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -12],
  });
};

const icons = {
  available: createIcon("#10b981"), // green
  warning: createIcon("#f59e0b"), // amber
  full: createIcon("#ef4444"), // red
  offline: createIcon("#64748b"), // gray
};

// Mock bin data around Phnom Penh
const mockBins = [
  {
    id: "BIN-PP-001",
    name: "Phnom Penh Central Market",
    position: [11.5696, 104.921] as [number, number],
    status: "full" as const,
    fill: 100,
  },
  {
    id: "BIN-PP-002",
    name: "Wat Phnom Area",
    position: [11.576, 104.918] as [number, number],
    status: "available" as const,
    fill: 32,
  },
  {
    id: "BIN-PP-003",
    name: "Riverside Park",
    position: [11.562, 104.931] as [number, number],
    status: "warning" as const,
    fill: 78,
  },
  {
    id: "BIN-PP-004",
    name: "Olympic Stadium",
    position: [11.558, 104.91] as [number, number],
    status: "available" as const,
    fill: 18,
  },
  {
    id: "BIN-PP-005",
    name: "Toul Tom Poung Market",
    position: [11.545, 104.92] as [number, number],
    status: "full" as const,
    fill: 96,
  },
  {
    id: "BIN-PP-006",
    name: "Russian Market Area",
    position: [11.548, 104.925] as [number, number],
    status: "offline" as const,
    fill: 0,
  },
  {
    id: "BIN-PP-007",
    name: "Independence Monument",
    position: [11.5565, 104.9282] as [number, number],
    status: "warning" as const,
    fill: 71,
  },
  {
    id: "BIN-PP-008",
    name: "Royal Palace Area",
    position: [11.563, 104.9315] as [number, number],
    status: "available" as const,
    fill: 25,
  },
];

const statusLabel = {
  available: "Available",
  warning: "Warning",
  full: "Full",
  offline: "Offline",
};

const statusColor = {
  available: "text-emerald-600",
  warning: "text-amber-600",
  full: "text-rose-600",
  offline: "text-slate-500",
};

export const OSMMap: React.FC = () => {
  const center: [number, number] = [11.5564, 104.9282];

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
      <MapContainer
        center={center}
        zoom={13}
        scrollWheelZoom={false}
        zoomControl={false}
        className="z-0 h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Clean + / − zoom buttons */}
        <ZoomControl position="bottomright" />

        {/* All bins */}
        {mockBins.map((bin) => (
          <Marker key={bin.id} position={bin.position} icon={icons[bin.status]}>
            <Popup>
              <div className="text-sm min-w-[160px]">
                <p className="font-bold text-slate-800 m-0">{bin.id}</p>
                <p className="text-xs text-slate-500 m-0 mt-0.5">{bin.name}</p>
                <div className="mt-2 flex items-center justify-between">
                  <span
                    className={`text-xs font-semibold ${statusColor[bin.status]}`}
                  >
                    {statusLabel[bin.status]}
                  </span>
                  {bin.status !== "offline" && (
                    <span className="text-xs font-medium text-slate-600">
                      {bin.fill}%
                    </span>
                  )}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Floating status badge */}
      <div className="absolute top-4 left-4 z-[1000] rounded-xl bg-white/90 dark:bg-[#1E293B]/90 p-2.5 shadow-md backdrop-blur-md sm:p-3">
        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">
          Cambodia Network
        </h4>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          <span className="rounded-md bg-emerald-50 dark:bg-emerald-900/40 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
            All Active
          </span>
          <span className="rounded-md bg-rose-50 dark:bg-rose-900/40 px-2 py-0.5 text-[10px] font-semibold text-rose-700 dark:text-rose-400">
            12 Full
          </span>
        </div>
      </div>
    </div>
  );
};
