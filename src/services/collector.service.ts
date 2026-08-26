import apiClient from "../lib/api";
import type { CollectionLog } from "../types/collection-log";

export const collectorService = {
  getMyCollections: async (): Promise<CollectionLog[]> => {
    try {
      const response = await apiClient.get("/collectors/logs");
      return response.data.data || response.data;
    } catch (error) {
      console.error("Failed to fetch collection logs:", error);
      throw error;
    }
  },
};
