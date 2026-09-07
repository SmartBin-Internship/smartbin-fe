import { publicApi, unwrap, type ApiEnvelope } from "../lib/publicApi";
import type { Bin, BinStatus } from "../mock/bins";

interface PublicBin {
  id: string;
  name: string;
  locationName: string | null;
  latitude: number | null;
  longitude: number | null;
  status: BinStatus;
  fillLevelPct: number | null;
  batteryPct: number | null;
  recordedAt: string | null;
}

function formatTimeAgo(dateStr: string | null): string {
  if (!dateStr) return "—";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function toBin(bin: PublicBin): Bin {
  const position: [number, number] | undefined =
    bin.latitude != null && bin.longitude != null
      ? [bin.latitude, bin.longitude]
      : undefined;

  return {
    id: bin.name || bin.id,
    location: bin.locationName || bin.name || "Unknown location",
    status: bin.status,
    fill: bin.fillLevelPct,
    battery: bin.batteryPct,
    lastUpdated: formatTimeAgo(bin.recordedAt),
    actionRequired:
      bin.status === "full" ||
      bin.status === "offline" ||
      bin.status === "warning",
    position,
  };
}

export const publicBinService = {
  getPublicBins: async (signal?: AbortSignal): Promise<Bin[]> => {
    const res = await publicApi.get<ApiEnvelope<PublicBin[]>>("/public/bins", {
      signal,
    });
    return unwrap(res).map(toBin);
  },
};

export default publicBinService;
