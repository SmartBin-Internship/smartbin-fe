import apiClient from "../lib/api";
import type { Alert } from "../types/alert";

export const alertService = {
  /**
   * Get all alerts for the current owner
   */
  async getAll(): Promise<Alert[]> {
    const res = await apiClient.get("/alerts");
    return Array.isArray(res.data) ? res.data : (res.data?.data ?? []);
  },

  /**
   * Get only unresolved alerts
   */
  async getUnresolved(): Promise<Alert[]> {
    const res = await apiClient.get("/alerts/unresolved");
    // fallback if endpoint not ready yet
    const data = Array.isArray(res.data) ? res.data : (res.data?.data ?? []);
    return data.filter((a: Alert) => !a.isResolved);
  },

  /**
   * Mark an alert as resolved
   */
  async resolve(alertId: string): Promise<Alert> {
    const res = await apiClient.patch(`/alerts/${alertId}/resolve`);
    return res.data?.data ?? res.data;
  },
};
