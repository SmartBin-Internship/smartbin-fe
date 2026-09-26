import apiClient from "../lib/api";
import type { Alert } from "../types/alert";

const unwrapList = (resData: any): Alert[] => {
  if (Array.isArray(resData)) return resData;
  if (Array.isArray(resData?.data)) return resData.data;
  if (Array.isArray(resData?.data?.data)) return resData.data.data;
  return [];
};

const unwrapMeta = (
  resData: any,
): { page: number; totalPages: number } | null => {
  const meta = resData?.meta ?? resData?.data?.meta ?? null;
  if (!meta) return null;
  return {
    page: Number(meta.page ?? 1),
    totalPages: Number(meta.totalPages ?? 1),
  };
};

const unwrapOne = (resData: any): Alert => {
  if (resData?.data?.data) return resData.data.data;
  if (resData?.data) return resData.data;
  return resData;
};

const dedupeById = (alerts: Alert[]): Alert[] => {
  const seen = new Set<string>();
  const result: Alert[] = [];
  for (const a of alerts) {
    if (seen.has(a.id)) continue;
    seen.add(a.id);
    result.push(a);
  }
  return result;
};

export const alertService = {
  async getAll(): Promise<Alert[]> {
    const LIMIT = 100;

    const first = await apiClient.get("/alerts", {
      params: { page: 1, limit: LIMIT },
    });

    const firstPage = unwrapList(first.data);
    const meta = unwrapMeta(first.data);

    if (!meta || meta.totalPages <= 1) {
      return dedupeById(firstPage);
    }

    const all: Alert[] = [...firstPage];

    for (let page = 2; page <= meta.totalPages; page++) {
      const res = await apiClient.get("/alerts", {
        params: { page, limit: LIMIT },
      });
      all.push(...unwrapList(res.data));
    }

    return dedupeById(all);
  },

  /**
   * Bounded history for one bin — single page only (no full account walk).
   */
  async findByBin(binId: string, limit = 20): Promise<Alert[]> {
    const res = await apiClient.get("/alerts", {
      params: {
        binId,
        page: 1,
        limit,
        sortBy: "triggeredAt",
        sortOrder: "DESC",
      },
    });
    return dedupeById(unwrapList(res.data))
      .filter((a) => a.binId === binId)
      .slice(0, limit);
  },

  async getUnresolved(): Promise<Alert[]> {
    const res = await apiClient.get("/alerts/unresolved");
    return unwrapList(res.data).filter((a) => !a.isResolved);
  },

  async resolve(alertId: string): Promise<Alert> {
    const res = await apiClient.patch(`/alerts/${alertId}/resolve`, {});
    return unwrapOne(res.data);
  },
};
