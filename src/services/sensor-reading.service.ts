import { apiClient } from "../lib/api";

export interface SensorReading {
  id: string;
  binId: string;
  fillLevelPct: number;
  batteryPct: number | null;
  rssi: number | null;
  snr: number | null;
  recordedAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  timestamp?: string;
}

export const sensorReadingService = {
  /** GET /sensor-readings/bin/:binId — latest readings for one bin */
  findByBin: async (
    binId: string,
    limit = 50,
    signal?: AbortSignal,
  ): Promise<SensorReading[]> => {
    const res = await apiClient.get<ApiResponse<SensorReading[]>>(
      `/sensor-readings/bin/${binId}`,
      { params: { limit }, signal },
    );
    if (!res.data.success) {
      throw new Error(res.data.message || "Failed to fetch sensor readings");
    }
    return res.data.data ?? [];
  },
};
