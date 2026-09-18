import apiClient from "../lib/api";
import type { CollectionLog } from "../types/collection-log";

function unwrapList(payload: unknown): CollectionLog[] {
  if (Array.isArray(payload)) return payload as CollectionLog[];
  if (payload && typeof payload === "object") {
    const p = payload as { data?: unknown };
    if (Array.isArray(p.data)) return p.data as CollectionLog[];
    // nested { success, data: [...] }
    if (
      p.data &&
      typeof p.data === "object" &&
      Array.isArray((p.data as { data?: unknown }).data)
    ) {
      return (p.data as { data: CollectionLog[] }).data;
    }
  }
  return [];
}

export const collectorService = {
  /** Owner: only own bins' logs. Collector: only own logs. */
  getMyCollections: async (): Promise<CollectionLog[]> => {
    const response = await apiClient.get("/collectors/logs");
    return unwrapList(response.data);
  },
};
