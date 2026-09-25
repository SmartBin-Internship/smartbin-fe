import React, { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  Tooltip,
  ZoomControl,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import type { BinCard, BinStatusType } from "../../../types/bin";
import "leaflet/dist/leaflet.css";
import { useMapBins } from "./hooks/useMapBins";
import {
  createEndIcon,
  createStartIcon,
  createStopIcon,
  icons,
} from "./utils/mapIcons";
import { estimateRouteMinutes, totalRouteKm } from "./utils/routeStats";
import { FiltersPanel } from "./components/FiltersPanel";
import { HighPriorityList } from "./components/HighPriorityList";
import { MapLegend } from "./components/MapLegend";
import { RouteStatsChip } from "./components/RouteStatsChip";

/** Fit map only when enabled (initial load / filter change) — not on live data refresh */
function FitBounds({ bins, enabled }: { bins: BinCard[]; enabled: boolean }) {
  const map = useMap();
  useEffect(() => {
    if (!enabled) return;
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
  }, [bins, map, enabled]);
  return null;
}

export const MapPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<"all" | BinStatusType>(
    "all",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [showRoute, setShowRoute] = useState(false);

  const { bins, loading, error, shouldFitBounds, setShouldFitBounds, load } =
    useMapBins();

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filtered = bins.filter((bin) => {
    const matchesStatus = statusFilter === "all" || bin.status === statusFilter;
    const matchesSearch =
      normalizedQuery.length === 0 ||
      [bin.name, bin.location, bin.district || ""].some((value) =>
        value.toLowerCase().includes(normalizedQuery),
      );
    return matchesStatus && matchesSearch;
  });
  const highPriority = filtered.filter(
    (b) => b.status === "full" || b.status === "warning",
  );
  const routeBins = highPriority
    .filter((bin) => bin.latitude != null && bin.longitude != null)
    .sort((a, b) => (b.fill ?? -1) - (a.fill ?? -1));
  const routePositions = routeBins.map(
    (bin) => [bin.latitude!, bin.longitude!] as [number, number],
  );

  // Route stats (distance + estimated time), computed only when route has ≥ 2 stops
  const routeKm = routePositions.length > 1 ? totalRouteKm(routePositions) : 0;
  const routeMinutes =
    routePositions.length > 1
      ? estimateRouteMinutes(routeKm, routeBins.length)
      : 0;

  const center: [number, number] =
    bins.length > 0
      ? [bins[0].latitude!, bins[0].longitude!]
      : [11.5564, 104.9282];

  const setFilter = (s: "all" | BinStatusType) => {
    setStatusFilter(s);
    setShouldFitBounds(true); // user changed filter → re-fit once
  };

  const onSearchChange = (value: string) => {
    setSearchQuery(value);
    setShouldFitBounds(true);
  };

  return (
    <motion.div
      className="flex min-h-0 flex-1 flex-col gap-4 text-left lg:h-[calc(100vh-7rem)] lg:flex-row"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
    >
      <style>{`
        @keyframes bin-pulse {
          0%   { transform: scale(0.65); opacity: 0.65; }
          70%  { transform: scale(2.1); opacity: 0; }
          100% { transform: scale(2.1); opacity: 0; }
        }
        .leaflet-tooltip.map-bin-tip {
          background: #0f172a;
          color: #f8fafc;
          border: none;
          border-radius: 10px;
          padding: 8px 10px;
          box-shadow: 0 8px 20px rgba(0,0,0,0.25);
          font-size: 11px;
          line-height: 1.35;
          max-width: 180px;
        }
        .leaflet-tooltip.map-bin-tip::before {
          border-top-color: #0f172a;
        }
      `}</style>

      <div className="relative h-[42vh] min-h-[240px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-[#1E293B] sm:h-[48vh] lg:h-auto lg:min-h-0 lg:flex-1">
        {error && (
          <div className="absolute left-3 right-3 top-3 z-[500] flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-800 dark:bg-rose-900/30 dark:text-rose-300">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void load(false)}
              className="cursor-pointer border-none bg-transparent font-semibold underline"
            >
              {t("common.retry")}
            </button>
          </div>
        )}

        {/* Route stats chip — only shown when route is visible with ≥ 2 stops */}
        {showRoute && routePositions.length > 1 && (
          <RouteStatsChip
            stops={routeBins.length}
            km={routeKm}
            minutes={routeMinutes}
          />
        )}

        {loading && bins.length === 0 ? (
          <div className="flex h-full items-center justify-center gap-2 text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin" /> {t("map.loadingMap")}
          </div>
        ) : (
          <MapContainer
            center={center}
            zoom={13}
            scrollWheelZoom
            zoomControl={false}
            className="h-full w-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <ZoomControl position="bottomright" />
            <FitBounds bins={filtered} enabled={shouldFitBounds} />
            {showRoute && routePositions.length > 1 && (
              <Polyline
                positions={routePositions}
                pathOptions={{
                  color: "#0f766e",
                  weight: 4,
                  opacity: 0.85,
                  dashArray: "10 8",
                }}
              />
            )}
            {filtered.map((bin) => (
              <Marker
                key={bin.id}
                position={[bin.latitude!, bin.longitude!]}
                icon={icons[bin.status]}
                eventHandlers={{
                  click: () => navigate(`/owner/bins/${bin.id}`),
                }}
              >
                <Tooltip
                  direction="top"
                  offset={[0, -12]}
                  opacity={1}
                  className="map-bin-tip"
                >
                  <div>
                    <div className="font-bold text-white">{bin.name}</div>
                    <div className="text-slate-300">{bin.location}</div>
                    {bin.district ? (
                      <div className="text-emerald-300">{bin.district}</div>
                    ) : null}
                    <div className="mt-0.5 font-semibold capitalize text-slate-100">
                      {t(`common.${bin.status}`)}
                      {bin.fill !== null ? ` · ${bin.fill}%` : ""}
                    </div>
                  </div>
                </Tooltip>
              </Marker>
            ))}

            {/* Numbered stop markers — only when route is shown */}
            {showRoute &&
              routeBins.map((bin, idx) => {
                const isStart = idx === 0;
                const isEnd = idx === routeBins.length - 1;
                const color =
                  bin.status === "full"
                    ? "#dc2626"
                    : bin.status === "warning"
                      ? "#d97706"
                      : "#0f766e";
                const icon = isStart
                  ? createStartIcon()
                  : isEnd
                    ? createEndIcon()
                    : createStopIcon(idx + 1, color);
                return (
                  <Marker
                    key={`route-stop-${bin.id}`}
                    position={[bin.latitude!, bin.longitude!]}
                    icon={icon}
                    zIndexOffset={1000}
                    eventHandlers={{
                      click: () => navigate(`/owner/bins/${bin.id}`),
                    }}
                  >
                    <Tooltip
                      direction="top"
                      offset={[0, -16]}
                      opacity={1}
                      className="map-bin-tip"
                    >
                      <div>
                        <div className="font-bold text-white">
                          {isStart
                            ? `Start · 1 of ${routeBins.length}`
                            : isEnd
                              ? `End · ${routeBins.length} of ${routeBins.length}`
                              : `Stop ${idx + 1} of ${routeBins.length}`}
                        </div>
                        <div className="text-slate-300">{bin.name}</div>
                        <div className="text-slate-300">{bin.location}</div>
                        <div className="mt-0.5 font-semibold capitalize text-slate-100">
                          {t(`common.${bin.status}`)}
                          {bin.fill !== null ? ` · ${bin.fill}%` : ""}
                        </div>
                      </div>
                    </Tooltip>
                  </Marker>
                );
              })}
          </MapContainer>
        )}

        <MapLegend />
      </div>

      <div className="flex w-full flex-col gap-3 lg:h-full lg:w-80 lg:shrink-0">
        <FiltersPanel
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          statusFilter={statusFilter}
          onFilterChange={setFilter}
          showRoute={showRoute}
          onToggleRoute={() => setShowRoute((visible) => !visible)}
          routeBinsCount={routeBins.length}
          routePositionsLength={routePositions.length}
          routeKm={routeKm}
          routeMinutes={routeMinutes}
        />

        <HighPriorityList
          highPriority={highPriority}
          routeBins={routeBins}
          showRoute={showRoute}
          hasError={!!error}
          binsEmpty={bins.length === 0}
        />
      </div>
    </motion.div>
  );
};
