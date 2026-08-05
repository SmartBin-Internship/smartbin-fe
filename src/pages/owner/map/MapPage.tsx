import React, { useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  ZoomControl,
} from "react-leaflet";
import L from "leaflet";
import { useNavigate } from "react-router-dom";
import { RotateCcw } from "lucide-react";
import { mockMapBins, type MapBinStatus } from "../../../mock/map";
import "leaflet/dist/leaflet.css";

const createIcon = (color: string) =>
  L.divIcon({
    className: "",
    html: `<div style="background:${color};width:16px;height:16px;border-radius:50%;border:2.5px solid white;box-shadow:0 2px 5px rgba(0,0,0,0.35)"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -10],
  });

const icons = {
  available: createIcon("#10b981"),
  warning: createIcon("#f59e0b"),
  full: createIcon("#ef4444"),
  offline: createIcon("#64748b"),
};

export const MapPage: React.FC = () => {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<"all" | MapBinStatus>("all");

  const filtered =
    statusFilter === "all"
      ? mockMapBins
      : mockMapBins.filter((b) => b.status === statusFilter);

  const highPriority = mockMapBins.filter(
    (b) => b.status === "full" || b.status === "warning",
  );

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-4 text-left">
      <div className="relative flex-1 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B]">
        <MapContainer
          center={[11.5564, 104.9282]}
          zoom={13}
          scrollWheelZoom={true}
          zoomControl={false}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ZoomControl position="bottomright" />

          {filtered.map((bin) => (
            <Marker
              key={bin.id}
              position={bin.position}
              icon={icons[bin.status]}
              eventHandlers={{
                click: () => navigate(`/owner/bins/${bin.id}`),
              }}
            >
              <Popup>
                <div className="text-sm min-w-[150px]">
                  <p className="font-bold m-0">{bin.id}</p>
                  <p className="text-xs text-slate-500 m-0 mt-0.5">
                    {bin.name}
                  </p>
                  <p className="text-xs font-semibold mt-1 m-0 capitalize">
                    {bin.status} • {bin.fill}%
                  </p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        <div className="absolute bottom-4 left-4 z-[1000] flex flex-wrap gap-3 rounded-xl bg-white/95 dark:bg-[#1E293B]/95 px-3 py-2 shadow-md text-[11px]">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />{" "}
            Available
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Warning
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Full
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-500" /> Offline
          </span>
        </div>
      </div>

      <div className="hidden w-80 flex-col gap-4 lg:flex">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 m-0">
              Filters
            </h3>
            <button
              onClick={() => setStatusFilter("all")}
              className="text-xs text-slate-500 hover:text-emerald-600 flex items-center gap-1 bg-transparent border-none cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["all", "available", "warning", "full", "offline"] as const).map(
              (s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition border-none cursor-pointer ${
                    statusFilter === s
                      ? "bg-emerald-700 text-white"
                      : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ),
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 m-0">
              High Priority
            </h3>
            <span className="rounded-full bg-rose-100 dark:bg-rose-900/40 px-2 py-0.5 text-[10px] font-bold text-rose-600 dark:text-rose-400">
              {highPriority.length} Bins
            </span>
          </div>

          <div className="space-y-2">
            {highPriority.map((bin) => (
              <button
                key={bin.id}
                onClick={() => navigate(`/owner/bins/${bin.id}`)}
                className="w-full rounded-xl border border-slate-100 dark:border-slate-700 p-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer bg-transparent"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100 m-0">
                    {bin.id}
                  </p>
                  <span
                    className={`text-[10px] font-bold ${bin.status === "full" ? "text-rose-600" : "text-amber-600"}`}
                  >
                    {bin.fill}%
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 m-0 mt-0.5">
                  {bin.name}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
