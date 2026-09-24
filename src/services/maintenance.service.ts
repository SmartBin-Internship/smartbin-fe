import { apiClient } from "../lib/api";
import type {
  CreateMaintenancePayload,
  MaintenanceRequest,
} from "../types/maintenance";

interface ApiListResponse {
  success: boolean;
  message?: string;
  data: MaintenanceRequest[];
}

interface ApiOneResponse {
  success: boolean;
  message?: string;
  data: MaintenanceRequest;
}

export const maintenanceService = {
  getAll: async (): Promise<MaintenanceRequest[]> => {
    const res = await apiClient.get<ApiListResponse>("/maintenance-requests");
    if (!res.data.success) {
      throw new Error(res.data.message || "Failed to load requests");
    }
    return res.data.data ?? [];
  },

  /** Prefer server filter by binId; always bound client-side. */
  getByBin: async (
    binId: string,
    limit = 20,
  ): Promise<MaintenanceRequest[]> => {
    const res = await apiClient.get<ApiListResponse>("/maintenance-requests", {
      params: { binId },
    });
    if (!res.data.success) {
      throw new Error(res.data.message || "Failed to load requests");
    }
    return (res.data.data ?? [])
      .filter((r) => r.binId === binId)
      .slice(0, limit);
  },

  create: async (
    payload: CreateMaintenancePayload,
  ): Promise<MaintenanceRequest> => {
    const res = await apiClient.post<ApiOneResponse>(
      "/maintenance-requests",
      payload,
    );
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || "Failed to create request");
    }
    return res.data.data;
  },
};
