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

const createIcon = (color: string, pulse = false) =>
  L.divIcon({
    className: "",
    html: `
      <div style="position:relative;width:28px;height:28px;">
        ${
          pulse
            ? `<span style="position:absolute;inset:0;border-radius:50%;background:${color};opacity:0.35;animation:bin-pulse 1.2s ease-out infinite;"></span>`
            : ""
        }
        <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:${color};width:20px;height:20px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.45);"></div>
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });

const icons = {
  available: createIcon("#059669"),
  warning: createIcon("#d97706"),
  full: createIcon("#dc2626", true),
  offline: createIcon("#64748b"),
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
      `}</style>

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
        <ZoomControl position="bottomright" />
        <FitBounds bins={withCoords} />

        {withCoords.map((bin) => (
          <Marker
            key={bin.id}
            position={[bin.latitude!, bin.longitude!]}
            icon={icons[bin.status]}
          >
            <Popup>
              <div className="min-w-[140px] text-sm">
                <p className="m-0 font-bold text-slate-800">{bin.name}</p>
                <p className="m-0 mt-0.5 text-xs text-slate-500">
                  {bin.location}
                </p>
                <p className="m-0 mt-1 text-xs font-semibold capitalize">
                  {bin.status}
                  {bin.fill !== null ? ` • ${bin.fill}%` : ""}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};
