import { apiClient } from "../lib/api";
import type { SmartBin, BinCard, BinStatusType } from "../types/bin";

interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  timestamp?: string;
}

function formatTimeAgo(dateStr?: string | null): string {
  if (!dateStr) return "—";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

/**
 * Priority:
 * 1. explicit API offline
 * 2. no real reading (recordedAt null / missing) → offline
 * 3. fill thresholds → full / warning / available
 */
function deriveStatus(
  bin: SmartBin,
  fill: number | null,
  apiStatus: BinStatusType | null | undefined,
  hasReading: boolean,
): BinStatusType {
  if (apiStatus === "offline") return "offline";
  if (!hasReading || fill === null) return "offline";

  const critical = bin.criticalThreshold ?? 90;
  const warning = bin.warningThreshold ?? 80;

  if (fill >= critical) return "full";
  if (fill >= warning) return "warning";
  return "available";
}

export function toBinCard(bin: SmartBin): BinCard {
  const st = bin.status;

  const hasReading =
    st != null && st.recordedAt != null && st.recordedAt !== "";

  const fill = hasReading ? (st?.fillLevelPct ?? null) : null;
  const battery = hasReading ? (st?.batteryPct ?? null) : null;
  const status = deriveStatus(bin, fill, st?.status, hasReading);

  const lastUpdated = hasReading ? formatTimeAgo(st!.recordedAt) : "—";

  const actionRequired =
    status === "full" || status === "offline" || status === "warning";

  return {
    id: bin.id,
    name: bin.name,
    location: bin.locationName || bin.name,
    district: bin.district?.trim() || null,
    status,
    fill,
    battery,
    lastUpdated,
    actionRequired,
    latitude: bin.latitude != null ? Number(bin.latitude) : null,
    longitude: bin.longitude != null ? Number(bin.longitude) : null,
  };
}

export const binService = {
  getAll: async (signal?: AbortSignal): Promise<SmartBin[]> => {
    const res = await apiClient.get<ApiResponse<SmartBin[]>>("/bins", {
      signal,
    });
    if (!res.data.success) {
      throw new Error(res.data.message || "Failed to fetch bins");
    }
    return res.data.data ?? [];
  },

  getById: async (id: string, signal?: AbortSignal): Promise<SmartBin> => {
    const res = await apiClient.get<ApiResponse<SmartBin>>(`/bins/${id}`, {
      signal,
    });
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || "Bin not found");
    }
    return res.data.data;
  },

  getCards: async (signal?: AbortSignal): Promise<BinCard[]> => {
    const bins = await binService.getAll(signal);
    return bins.map(toBinCard);
  },
};
