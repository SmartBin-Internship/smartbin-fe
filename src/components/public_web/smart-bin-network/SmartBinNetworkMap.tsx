import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  ZoomControl,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Bin, BinStatus } from "../../../mock/bins";
import { Battery, Clock } from "lucide-react";

type BinWithPosition = Bin & {
  position?: [number, number];
};

const statusColors: Record<BinStatus | "selected", string> = {
  available: "#10b981",
  warning: "#f59e0b",
  full: "#ef4444",
  offline: "#64748b",
  selected: "#0ea5e9",
};

const statusLabel: Record<BinStatus, string> = {
  available: "Available",
  warning: "Warning",
  full: "Full",
  offline: "Offline",
};

const createIcon = (color: string, label: string) =>
  L.divIcon({
    className: "",
    html: `
      <div
        role="button"
        aria-label=${JSON.stringify(label)}
        title=${JSON.stringify(label)}
        style="
          background-color: ${color};
          width: 22px;
          height: 22px;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        "
      ></div>
    `,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -12],
  });

function MapAutoPan({
  bins,
  selectedBin,
}: {
  bins: BinWithPosition[];
  selectedBin: BinWithPosition | null;
}) {
  const map = useMap();

  useEffect(() => {
    const positions = bins
      .map((bin) => bin.position)
      .filter((position): position is [number, number] => Boolean(position));

    if (selectedBin?.position) {
      map.flyTo(selectedBin.position, 13, {
        duration: 0.8,
      });
      return;
    }

    if (!positions.length) {
      return;
    }

    if (positions.length === 1) {
      map.setView(positions[0], 13);
      return;
    }

    const bounds = L.latLngBounds(positions);

    map.fitBounds(bounds, {
      padding: [40, 40],
      maxZoom: 13,
    });
  }, [map, bins, selectedBin]);

  return null;
}

interface SmartBinNetworkMapProps {
  bins: BinWithPosition[];
  selectedBinId: string | null;
  onMarkerClick: (id: string) => void;
  selectedBin: BinWithPosition | null;
}

export function SmartBinNetworkMap({
  bins,
  selectedBinId,
  onMarkerClick,
  selectedBin,
}: SmartBinNetworkMapProps) {
  const center: [number, number] = selectedBin?.position ?? [12.5657, 104.991];

  return (
    <div className="relative rounded-4xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-950">
      <div className="relative isolate z-0 h-130 min-h-105 overflow-hidden rounded-4xl">
        <MapContainer
          center={center}
          zoom={13}
          scrollWheelZoom={false}
          zoomControl={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Keep zoom controls away from the status legend. */}
          <ZoomControl position="bottomleft" />

          <MapAutoPan bins={bins} selectedBin={selectedBin} />

          {/* Bins without coordinates are kept in the textual list but skipped
              here — placing them at a fallback point would fabricate a location. */}
          {bins.map((bin) => {
            if (!bin.position) {
              return null;
            }

            const markerLabel =
              `Smart bin ${bin.id}, ` +
              `${statusLabel[bin.status]} status, ` +
              `located at ${bin.location}` +
              `${bin.id === selectedBinId ? ", selected" : ""}`;

            const icon = createIcon(
              bin.id === selectedBinId
                ? statusColors.selected
                : statusColors[bin.status],
              markerLabel,
            );

            return (
              <Marker
                key={bin.id}
                position={bin.position}
                icon={icon}
                title={markerLabel}
                eventHandlers={{
                  click: () => onMarkerClick(bin.id),

                  keypress: (event) => {
                    if (event.originalEvent?.key === "Enter") {
                      onMarkerClick(bin.id);
                    }
                  },
                }}
              >
                <Popup className="leaflet-popup-transparent">
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm shadow-sm dark:border-slate-800 dark:bg-slate-950">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      {bin.id}
                    </p>

                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {bin.location}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-full bg-slate-100 px-2 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {statusLabel[bin.status]}
                      </span>

                      {bin.fill !== null && (
                        <span className="rounded-full bg-slate-100 px-2 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          {bin.fill}% full
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Battery className="h-3.5 w-3.5" />
                        {bin.battery !== null ? `${bin.battery}%` : "—"}
                      </span>

                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {bin.lastUpdated}
                      </span>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      <div className="absolute left-6 top-6 z-10 rounded-3xl bg-white/95 px-4 py-3 shadow-lg shadow-slate-200/70 backdrop-blur-sm dark:bg-slate-950/90 dark:shadow-slate-950/40">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-sky-600 dark:text-cyan-300">
          Smart bin network
        </p>

        <p className="mt-1 text-sm font-semibold text-slate-950 dark:text-slate-100">
          Live status map across Cambodia.
        </p>
      </div>

      <div className="absolute bottom-6 right-6 z-10 grid gap-3 rounded-3xl bg-slate-50/95 p-4 text-sm shadow-lg shadow-slate-200/60 backdrop-blur-sm dark:bg-slate-950/90 dark:text-slate-100 dark:shadow-slate-950/40">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          <span>Available</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
          <span>Warning</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
          <span>Full</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
          <span>Offline</span>
        </div>
      </div>
    </div>
  );
}
