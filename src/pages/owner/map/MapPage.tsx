import React, { useEffect, useState, useCallback, useRef } from "react";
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
import { RotateCcw, Loader2, Search, Route, Clock, Ruler } from "lucide-react";
import { binService } from "../../../services/bin.service";
import type { BinCard, BinStatusType } from "../../../types/bin";
import "leaflet/dist/leaflet.css";

const createIcon = (color: string, pulse = false) =>
  L.divIcon({
    className: "",
    html: `
      <div style="position:relative;width:28px;height:28px;">
        ${
          pulse
            ? `<span style="position:absolute;inset:0;border-radius:50%;background:${color};opacity:0.5;animation:bin-pulse 0.9s ease-out infinite;"></span>`
            : ""
        }
        <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:${color};width:20px;height:20px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.45);"></div>
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });

// Numbered stop marker for the collection route (1, 2, 3 …)
const createStopIcon = (index: number, color: string) =>
  L.divIcon({
    className: "",
    html: `
      <div style="position:relative;width:30px;height:30px;">
        <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:${color};width:26px;height:26px;border-radius:50%;border:3px solid white;box-shadow:0 2px 10px rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;color:white;font-weight:800;font-size:12px;font-family:system-ui,sans-serif;">
          ${index}
        </div>
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -15],
  });

// Distinct start marker (green pill "START" above the pin)
const createStartIcon = () =>
  L.divIcon({
    className: "",
    html: `
      <div style="position:relative;width:34px;height:34px;">
        <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:#059669;width:22px;height:22px;border-radius:50%;border:3px solid white;box-shadow:0 2px 10px rgba(0,0,0,0.5);"></div>
        <div style="position:absolute;top:-16px;left:50%;transform:translateX(-50%);background:#059669;color:white;font-size:9px;font-weight:800;font-family:system-ui,sans-serif;padding:2px 6px;border-radius:9999px;white-space:nowrap;letter-spacing:0.5px;box-shadow:0 2px 6px rgba(0,0,0,0.25);">START</div>
      </div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -17],
  });

// Distinct end marker (dark flag "END")
const createEndIcon = () =>
  L.divIcon({
    className: "",
    html: `
      <div style="position:relative;width:34px;height:34px;">
        <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:#0f172a;width:22px;height:22px;border-radius:50%;border:3px solid white;box-shadow:0 2px 10px rgba(0,0,0,0.5);"></div>
        <div style="position:absolute;top:-16px;left:50%;transform:translateX(-50%);background:#0f172a;color:white;font-size:9px;font-weight:800;font-family:system-ui,sans-serif;padding:2px 6px;border-radius:9999px;white-space:nowrap;letter-spacing:0.5px;box-shadow:0 2px 6px rgba(0,0,0,0.25);">END</div>
      </div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -17],
  });

const icons = {
  available: createIcon("#059669"),
  warning: createIcon("#d97706"),
  full: createIcon("#dc2626", true),
  offline: createIcon("#64748b"),
};

/** Haversine distance in kilometres between two [lat, lng] points. */
function haversineKm(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const lat1 = toRad(a[0]);
  const lat2 = toRad(b[0]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Total route distance along a polyline, in km. */
function totalRouteKm(positions: [number, number][]): number {
  let sum = 0;
  for (let i = 1; i < positions.length; i++) {
    sum += haversineKm(positions[i - 1], positions[i]);
  }
  return sum;
}

/** Rough travel time estimate. Assumes avg 22 km/h in city traffic + 3 min per stop. */
function estimateRouteMinutes(km: number, stops: number): number {
  const driveMin = (km / 22) * 60;
  const stopMin = stops * 3;
  return Math.max(1, Math.round(driveMin + stopMin));
}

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
  const [bins, setBins] = useState<BinCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const requestIdRef = useRef(0);
  const debounceTimerRef = useRef<number | null>(null);
  const inFlightRef = useRef(false);
  const pendingRefreshRef = useRef(false);
  // true only for first successful load and when user changes filter
  const [shouldFitBounds, setShouldFitBounds] = useState(true);

  const load = useCallback(
    async (silent = false) => {
      if (silent && inFlightRef.current) {
        pendingRefreshRef.current = true;
        return;
      }

      const requestId = ++requestIdRef.current;
      inFlightRef.current = true;
      if (silent) pendingRefreshRef.current = false;

      try {
        if (!silent) {
          setLoading(true);
          setError("");
        }
        const data = await binService.getCards();
        if (requestId !== requestIdRef.current) return;
        setBins(data.filter((b) => b.latitude != null && b.longitude != null));
        setError("");
        setLoading(false);
        // First non-silent load: allow FitBounds once, then lock viewport
        if (!silent) {
          setShouldFitBounds(true);
        }
      } catch (err: unknown) {
        if (requestId !== requestIdRef.current) return;
        if (!silent) {
          setBins([]);
          setError(err instanceof Error ? err.message : t("map.failedLoadMap"));
        }
        setLoading(false);
      } finally {
        inFlightRef.current = false;
        if (pendingRefreshRef.current) {
          pendingRefreshRef.current = false;
          void load(true);
        }
      }
    },
    [t],
  );

  useEffect(() => {
    void load(false);
  }, [load]);

  // After FitBounds runs once for initial data, stop auto-fitting on later bin array updates
  useEffect(() => {
    if (!shouldFitBounds || bins.length === 0) return;
    const id = window.setTimeout(() => setShouldFitBounds(false), 0);
    return () => window.clearTimeout(id);
  }, [shouldFitBounds, bins]);

  useEffect(() => {
    const onBinUpdated = () => {
      if (debounceTimerRef.current != null) {
        window.clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = window.setTimeout(() => {
        debounceTimerRef.current = null;
        void load(true); // silent → does not set shouldFitBounds
      }, 400);
    };

    window.addEventListener("bin-updated", onBinUpdated);
    return () => {
      window.removeEventListener("bin-updated", onBinUpdated);
      if (debounceTimerRef.current != null) {
        window.clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };
  }, [load]);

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

  const filterLabel = (s: "all" | BinStatusType) =>
    s === "all" ? t("common.all") : t(`common.${s}`);

  const setFilter = (s: "all" | BinStatusType) => {
    setStatusFilter(s);
    setShouldFitBounds(true); // user changed filter → re-fit once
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
          <div className="absolute right-3 top-3 z-[500] flex flex-wrap items-center gap-2 rounded-xl bg-white/95 px-3 py-2 text-[11px] font-semibold text-slate-700 shadow-md backdrop-blur-sm dark:bg-[#1E293B]/95 dark:text-slate-200">
            <span className="flex items-center gap-1.5">
              <Route className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              {routeBins.length} stops
            </span>
            <span className="h-3 w-px bg-slate-200 dark:bg-slate-600" />
            <span className="flex items-center gap-1.5">
              <Ruler className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              {routeKm < 1
                ? `${Math.round(routeKm * 1000)} m`
                : `${routeKm.toFixed(1)} km`}
            </span>
            <span className="h-3 w-px bg-slate-200 dark:bg-slate-600" />
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              ~{routeMinutes} min
            </span>
          </div>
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

        <div className="absolute bottom-3 left-3 z-[500] flex max-w-[calc(100%-1.5rem)] flex-wrap gap-2 rounded-xl bg-white/95 px-3 py-2 text-[11px] shadow-md dark:bg-[#1E293B]/95">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
            {t("common.available")}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-600" />
            {t("common.warning")}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />
            {t("common.full")}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
            {t("common.offline")}
          </span>
        </div>
      </div>

      <div className="flex w-full flex-col gap-3 lg:h-full lg:w-80 lg:shrink-0">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-[#1E293B]">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="m-0 text-sm font-bold text-slate-800 dark:text-slate-100">
              {t("map.filters")}
            </h3>
            <button
              type="button"
              onClick={() => setFilter("all")}
              className="flex cursor-pointer items-center gap-1 border-none bg-transparent text-xs text-slate-500 transition hover:text-emerald-600"
            >
              <RotateCcw className="h-3 w-3" /> {t("map.reset")}
            </button>
          </div>
          <label className="relative mb-3 block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setShouldFitBounds(true);
              }}
              placeholder="Search bins, locations..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-700 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:focus:bg-slate-800"
            />
          </label>
          <div className="flex flex-wrap gap-1.5">
            {(["all", "available", "warning", "full", "offline"] as const).map(
              (s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setFilter(s)}
                  className={`cursor-pointer rounded-full border-none px-2.5 py-1 text-[11px] font-semibold transition active:scale-[0.97] ${
                    statusFilter === s
                      ? "bg-emerald-700 text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                  }`}
                >
                  {filterLabel(s)}
                </button>
              ),
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowRoute((visible) => !visible)}
            className={`mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              showRoute
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400"
                : "border-slate-200 bg-transparent text-slate-500 dark:border-slate-600 dark:text-slate-400"
            }`}
          >
            <Route className="h-4 w-4" />
            {showRoute ? "Hide collection route" : "Show collection route"}
          </button>
          {showRoute && routeBins.length > 0 && (
            <p className="m-0 mt-2 text-[10px] text-slate-500 dark:text-slate-400">
              Route follows {routeBins.length} full or warning bin
              {routeBins.length === 1 ? "" : "s"}, highest fill first.
              {routePositions.length > 1 && (
                <>
                  {" "}
                  ≈{" "}
                  {routeKm < 1
                    ? `${Math.round(routeKm * 1000)} m`
                    : `${routeKm.toFixed(1)} km`}{" "}
                  · ~{routeMinutes} min.
                </>
              )}
            </p>
          )}
        </div>

        <div className="max-h-[38vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-[#1E293B] lg:max-h-none lg:flex-1">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="m-0 text-sm font-bold text-slate-800 dark:text-slate-100">
              {t("map.highPriority")}
            </h3>
            <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-600 dark:bg-rose-900/40 dark:text-rose-400">
              {t("map.highPriorityBins", { count: highPriority.length })}
            </span>
          </div>
          {error && bins.length === 0 ? (
            <p className="m-0 text-xs text-rose-600">{t("map.loadError")}</p>
          ) : highPriority.length === 0 ? (
            <p className="m-0 text-xs text-slate-500">
              {t("map.noHighPriority")}
            </p>
          ) : (
            <div className="space-y-2">
              {highPriority.map((bin) => {
                // Show the stop number on the sidebar card when the route is visible
                const routeIndex = showRoute
                  ? routeBins.findIndex((rb) => rb.id === bin.id)
                  : -1;
                const showStopNumber = routeIndex !== -1;
                const isStart = showStopNumber && routeIndex === 0;
                const isEnd =
                  showStopNumber && routeIndex === routeBins.length - 1;
                return (
                  <button
                    key={bin.id}
                    type="button"
                    onClick={() => navigate(`/owner/bins/${bin.id}`)}
                    className={`w-full cursor-pointer rounded-xl border p-3 text-left shadow-sm transition hover:shadow-md active:scale-[0.99] ${
                      bin.status === "full"
                        ? "border-rose-200 bg-rose-50/80 dark:border-rose-800 dark:bg-rose-950/30"
                        : "border-amber-200 bg-amber-50/80 dark:border-amber-800 dark:bg-amber-950/30"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="m-0 flex min-w-0 items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                        {showStopNumber && (
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold text-white ${
                              isStart
                                ? "bg-emerald-600"
                                : isEnd
                                  ? "bg-slate-900"
                                  : bin.status === "full"
                                    ? "bg-rose-600"
                                    : "bg-amber-600"
                            }`}
                            title={
                              isStart
                                ? "Start of route"
                                : isEnd
                                  ? "End of route"
                                  : `Stop ${routeIndex + 1}`
                            }
                          >
                            {isStart ? "S" : isEnd ? "E" : routeIndex + 1}
                          </span>
                        )}
                        <span className="truncate">{bin.name}</span>
                      </p>
                      <span
                        className={`shrink-0 text-[10px] font-bold ${
                          bin.status === "full"
                            ? "text-rose-600"
                            : "text-amber-600"
                        }`}
                      >
                        {bin.fill !== null
                          ? `${bin.fill}%`
                          : t(`common.${bin.status}`)}
                      </span>
                    </div>
                    <p className="m-0 mt-0.5 text-[11px] text-slate-500">
                      {bin.location}
                    </p>
                    {bin.district ? (
                      <p className="m-0 mt-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                        {bin.district}
                      </p>
                    ) : null}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
