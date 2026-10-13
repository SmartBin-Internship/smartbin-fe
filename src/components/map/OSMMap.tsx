import React, { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  ZoomControl,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import type { BinCard } from "../../types/bin";
import "leaflet/dist/leaflet.css";

const STATUS_META = {
  available: { color: "#059669", label: "Available" },
  warning: { color: "#d97706", label: "Warning" },
  full: { color: "#dc2626", label: "Full" },
  offline: { color: "#64748b", label: "Offline" },
} as const;

const createIcon = (color: string, pulse = false) =>
  L.divIcon({
    className: "",
    html: `
      <div style="position:relative;width:26px;height:26px;">
        ${
          pulse
            ? `<span style="position:absolute;inset:0;border-radius:50%;background:${color};opacity:0.35;animation:bin-pulse 1.2s ease-out infinite;"></span>`
            : ""
        }
        <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:${color};width:18px;height:18px;border-radius:50%;border:2.5px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.4);"></div>
      </div>
    `,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -13],
  });

const icons = {
  available: createIcon(STATUS_META.available.color),
  warning: createIcon(STATUS_META.warning.color),
  full: createIcon(STATUS_META.full.color, true),
  offline: createIcon(STATUS_META.offline.color),
};

function FitBounds({ bins }: { bins: BinCard[] }) {
  const map = useMap();

  useEffect(() => {
    const pts = bins.filter((b) => b.latitude != null && b.longitude != null);
    if (pts.length === 0) return;

    if (pts.length === 1) {
      map.setView([pts[0].latitude!, pts[0].longitude!], 15);
      return;
    }

    const bounds = L.latLngBounds(
      pts.map((b) => [b.latitude!, b.longitude!] as [number, number]),
    );
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
  }, [bins, map]);

  return null;
}

interface OSMMapProps {
  bins?: BinCard[];
}

export const OSMMap: React.FC<OSMMapProps> = ({ bins = [] }) => {
  const withCoords = bins.filter(
    (b) => b.latitude != null && b.longitude != null,
  );

  const center: [number, number] =
    withCoords.length > 0
      ? [withCoords[0].latitude!, withCoords[0].longitude!]
      : [11.5564, 104.9282];

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-slate-200 shadow-sm dark:border-slate-700">
      <style>{`
        @keyframes bin-pulse {
          0%   { transform: scale(0.85); opacity: 0.4; }
          70%  { transform: scale(1.6); opacity: 0; }
          100% { transform: scale(1.6); opacity: 0; }
        }

        /* Minimal popup: no wasted padding, fixed small width, tight lines */
        .bin-popup .leaflet-popup-content-wrapper {
          padding: 0;
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 6px 16px rgba(15, 23, 42, 0.18);
          background: #ffffff;
          color: #0f172a;
        }
        .bin-popup .leaflet-popup-content {
          margin: 0;
          width: 148px !important;
        }
        .bin-popup .leaflet-popup-tip {
          box-shadow: 0 2px 6px rgba(15, 23, 42, 0.1);
          background: #ffffff;
        }
        .bin-popup .leaflet-popup-close-button {
          top: 2px !important;
          right: 4px !important;
          color: #94a3b8 !important;
          font-size: 14px !important;
        }

        /* Dark mode: flip popup surface + text + tip + close button */
        .dark .bin-popup .leaflet-popup-content-wrapper {
          background: #1e293b;
          color: #f1f5f9;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.45);
        }
        .dark .bin-popup .leaflet-popup-tip {
          background: #1e293b;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
        }
        .dark .bin-popup .leaflet-popup-close-button {
          color: #cbd5e1 !important;
        }
        .dark .bin-popup .leaflet-popup-close-button:hover {
          color: #f1f5f9 !important;
        }
      `}</style>

      <MapContainer
        center={center}
        zoom={13}
        scrollWheelZoom={true}
        zoomControl={false}
        className="z-0 h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ZoomControl position="bottomright" />
        <FitBounds bins={withCoords} />

        {withCoords.map((bin) => {
          const meta = STATUS_META[bin.status];
          return (
            <Marker
              key={bin.id}
              position={[bin.latitude!, bin.longitude!]}
              icon={icons[bin.status]}
            >
              <Popup className="bin-popup">
                <div className="px-2 py-1.5">
                  <p className="m-0 truncate text-[11px] font-bold leading-tight text-slate-800 dark:text-slate-100">
                    {bin.name}
                  </p>
                  <p className="m-0 mt-0.5 truncate text-[10px] leading-tight text-slate-500 dark:text-slate-300">
                    {bin.location}
                    {bin.district ? ` · ${bin.district}` : ""}
                  </p>
                  <p className="m-0 mt-1 flex items-center gap-1 truncate text-[10px] font-semibold leading-tight">
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: meta.color }}
                    />
                    <span style={{ color: meta.color }}>
                      {meta.label}
                      {bin.fill !== null ? ` ${bin.fill}%` : ""}
                    </span>
                  </p>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};
