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
