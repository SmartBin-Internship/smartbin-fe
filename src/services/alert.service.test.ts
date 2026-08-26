import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { alertService } from "./alert.service";
import apiClient from "../lib/api";

// Mock the apiClient
vi.mock("../lib/api", () => ({
  default: {
    get: vi.fn(),
    patch: vi.fn(),
  },
}));

describe("alertService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe("getAll", () => {
    it("should get all alerts when response data is an array", async () => {
      const mockAlerts = [
        {
          id: "1",
          type: "bin_full",
          isResolved: false,
          message: "Bin is full",
        },
        {
          id: "2",
          type: "low_battery",
          isResolved: true,
          message: "Low battery",
        },
      ];

      (apiClient.get as any).mockResolvedValue({ data: mockAlerts });

      const result = await alertService.getAll();

      expect(result).toEqual(mockAlerts);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts");
      expect(apiClient.get).toHaveBeenCalledTimes(1);
    });

    it("should handle response data with nested data property", async () => {
      const mockAlerts = [
        {
          id: "1",
          type: "bin_full",
          isResolved: false,
          message: "Bin is full",
        },
      ];

      (apiClient.get as any).mockResolvedValue({
        data: { data: mockAlerts },
      });

      const result = await alertService.getAll();

      expect(result).toEqual(mockAlerts);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts");
    });

    it("should return empty array when response data is null", async () => {
      (apiClient.get as any).mockResolvedValue({ data: null });

      const result = await alertService.getAll();

      expect(result).toEqual([]);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts");
    });

    it("should return empty array when response data is undefined", async () => {
      (apiClient.get as any).mockResolvedValue({ data: undefined });

      const result = await alertService.getAll();

      expect(result).toEqual([]);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts");
    });

    it("should return empty array when response data is empty array", async () => {
      (apiClient.get as any).mockResolvedValue({ data: [] });

      const result = await alertService.getAll();

      expect(result).toEqual([]);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts");
    });

    it("should handle API error when getting all alerts", async () => {
      const error = new Error("Network error");
      (apiClient.get as any).mockRejectedValue(error);

      await expect(alertService.getAll()).rejects.toThrow("Network error");
      expect(apiClient.get).toHaveBeenCalledWith("/alerts");
    });

    it("should handle 500 error from server", async () => {
      const error = {
        response: { status: 500, data: { message: "Server error" } },
      };
      (apiClient.get as any).mockRejectedValue(error);

      await expect(alertService.getAll()).rejects.toMatchObject(error);
    });

    it("should handle response with data.data as null", async () => {
      (apiClient.get as any).mockResolvedValue({
        data: { data: null },
      });

      const result = await alertService.getAll();

      expect(result).toEqual([]);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts");
    });

    it("should handle response with data.data as undefined", async () => {
      (apiClient.get as any).mockResolvedValue({
        data: { data: undefined },
      });

      const result = await alertService.getAll();

      expect(result).toEqual([]);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts");
    });
  });

  describe("getUnresolved", () => {
    it("should get only unresolved alerts when endpoint returns data array", async () => {
      const mockAlerts = [
        {
          id: "1",
          type: "bin_full",
          isResolved: false,
          message: "Bin is full",
        },
        {
          id: "2",
          type: "low_battery",
          isResolved: true,
          message: "Low battery",
        },
        {
          id: "3",
          type: "temperature",
          isResolved: false,
          message: "High temp",
        },
      ];

      (apiClient.get as any).mockResolvedValue({ data: mockAlerts });

      const result = await alertService.getUnresolved();

      expect(result).toHaveLength(2);
      expect(result).toEqual([
        {
          id: "1",
          type: "bin_full",
          isResolved: false,
          message: "Bin is full",
        },
        {
          id: "3",
          type: "temperature",
          isResolved: false,
          message: "High temp",
        },
      ]);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts/unresolved");
      expect(apiClient.get).toHaveBeenCalledTimes(1);
    });

    it("should handle nested data structure for unresolved alerts", async () => {
      const mockAlerts = [
        {
          id: "1",
          type: "bin_full",
          isResolved: false,
          message: "Bin is full",
        },
        {
          id: "2",
          type: "low_battery",
          isResolved: true,
          message: "Low battery",
        },
      ];

      (apiClient.get as any).mockResolvedValue({
        data: { data: mockAlerts },
      });

      const result = await alertService.getUnresolved();

      expect(result).toHaveLength(1);
      expect(result[0].isResolved).toBe(false);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts/unresolved");
    });

    it("should return empty array when all alerts are resolved", async () => {
      const mockAlerts = [
        { id: "1", type: "bin_full", isResolved: true, message: "Bin is full" },
        {
          id: "2",
          type: "low_battery",
          isResolved: true,
          message: "Low battery",
        },
      ];

      (apiClient.get as any).mockResolvedValue({ data: mockAlerts });

      const result = await alertService.getUnresolved();

      expect(result).toEqual([]);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts/unresolved");
    });

    it("should return empty array when response data is null", async () => {
      (apiClient.get as any).mockResolvedValue({ data: null });

      const result = await alertService.getUnresolved();

      expect(result).toEqual([]);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts/unresolved");
    });

    it("should return empty array when response data is empty array", async () => {
      (apiClient.get as any).mockResolvedValue({ data: [] });

      const result = await alertService.getUnresolved();

      expect(result).toEqual([]);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts/unresolved");
    });

    it("should filter out resolved alerts even if endpoint returns all alerts", async () => {
      const mockAlerts = [
        {
          id: "1",
          type: "bin_full",
          isResolved: false,
          message: "Bin is full",
        },
        {
          id: "2",
          type: "low_battery",
          isResolved: true,
          message: "Low battery",
        },
        { id: "3", type: "overflow", isResolved: false, message: "Overflow" },
      ];

      (apiClient.get as any).mockResolvedValue({ data: mockAlerts });

      const result = await alertService.getUnresolved();

      expect(result.every((alert) => !alert.isResolved)).toBe(true);
      expect(result).toHaveLength(2);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts/unresolved");
    });

    it("should handle API error when getting unresolved alerts", async () => {
      const error = new Error("Network error");
      (apiClient.get as any).mockRejectedValue(error);

      await expect(alertService.getUnresolved()).rejects.toThrow(
        "Network error",
      );
      expect(apiClient.get).toHaveBeenCalledWith("/alerts/unresolved");
    });

    it("should handle response with data.data as null", async () => {
      (apiClient.get as any).mockResolvedValue({
        data: { data: null },
      });

      const result = await alertService.getUnresolved();

      expect(result).toEqual([]);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts/unresolved");
    });
  });

  describe("resolve", () => {
    const alertId = "123";

    it("should resolve an alert successfully when response has nested data", async () => {
      const mockResolvedAlert = {
        id: alertId,
        isResolved: true,
        resolvedAt: new Date().toISOString(),
      };

      (apiClient.patch as any).mockResolvedValue({
        data: { data: mockResolvedAlert },
      });

      const result = await alertService.resolve(alertId);

      expect(result).toEqual(mockResolvedAlert);
      expect(apiClient.patch).toHaveBeenCalledWith(
        `/alerts/${alertId}/resolve`,
      );
      expect(apiClient.patch).toHaveBeenCalledTimes(1);
    });

    it("should resolve an alert successfully when response data is direct", async () => {
      const mockResolvedAlert = {
        id: alertId,
        isResolved: true,
        resolvedAt: new Date().toISOString(),
      };

      (apiClient.patch as any).mockResolvedValue({
        data: mockResolvedAlert,
      });

      const result = await alertService.resolve(alertId);

      expect(result).toEqual(mockResolvedAlert);
      expect(apiClient.patch).toHaveBeenCalledWith(
        `/alerts/${alertId}/resolve`,
      );
    });

    it("should handle resolving an already resolved alert", async () => {
      const mockResolvedAlert = {
        id: alertId,
        isResolved: true,
        resolvedAt: new Date().toISOString(),
      };

      (apiClient.patch as any).mockResolvedValue({
        data: { data: mockResolvedAlert },
      });

      const result = await alertService.resolve(alertId);

      expect(result.isResolved).toBe(true);
      expect(apiClient.patch).toHaveBeenCalledWith(
        `/alerts/${alertId}/resolve`,
      );
    });

    it("should handle 404 error when resolving non-existent alert", async () => {
      const error = {
        response: {
          status: 404,
          data: { message: "Alert not found" },
        },
      };
      (apiClient.patch as any).mockRejectedValue(error);

      await expect(alertService.resolve("999")).rejects.toMatchObject(error);
      expect(apiClient.patch).toHaveBeenCalledWith("/alerts/999/resolve");
    });

    it("should handle network error when resolving", async () => {
      const error = new Error("Network timeout");
      (apiClient.patch as any).mockRejectedValue(error);

      await expect(alertService.resolve(alertId)).rejects.toThrow(
        "Network timeout",
      );
      expect(apiClient.patch).toHaveBeenCalledWith(
        `/alerts/${alertId}/resolve`,
      );
    });

    it("should handle 403 error when user is not authorized", async () => {
      const error = {
        response: {
          status: 403,
          data: { message: "Unauthorized to resolve this alert" },
        },
      };
      (apiClient.patch as any).mockRejectedValue(error);

      await expect(alertService.resolve(alertId)).rejects.toMatchObject(error);
      expect(apiClient.patch).toHaveBeenCalledWith(
        `/alerts/${alertId}/resolve`,
      );
    });

    it("should handle empty response data", async () => {
      (apiClient.patch as any).mockResolvedValue({ data: null });

      const result = await alertService.resolve(alertId);

      expect(result).toBeNull();
      expect(apiClient.patch).toHaveBeenCalledWith(
        `/alerts/${alertId}/resolve`,
      );
    });

    it("should handle response with undefined data", async () => {
      (apiClient.patch as any).mockResolvedValue({ data: undefined });

      const result = await alertService.resolve(alertId);

      expect(result).toBeUndefined();
      expect(apiClient.patch).toHaveBeenCalledWith(
        `/alerts/${alertId}/resolve`,
      );
    });
  });
});
