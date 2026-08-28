import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { alertService } from "./alert.service";
import apiClient from "../lib/api";

// Mock the apiClient
vi.mock("../lib/api", () => ({
  default: {
    get: vi.fn(),
    patch: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe("alertService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe("getAll - Pagination with deduplication", () => {
    it("should get all alerts when response data is an array (no pagination meta)", async () => {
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

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockAlerts });

      const result = await alertService.getAll();

      expect(result).toEqual(mockAlerts);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts", {
        params: { page: 1, limit: 100 },
      });
      expect(apiClient.get).toHaveBeenCalledTimes(1);
    });

    it("should fetch all pages when pagination meta exists (2 pages)", async () => {
      const page1Alerts = [
        { id: "1", message: "Alert 1", isResolved: false },
        { id: "2", message: "Alert 2", isResolved: false },
      ];
      const page2Alerts = [
        { id: "3", message: "Alert 3", isResolved: false },
        { id: "4", message: "Alert 4", isResolved: false },
      ];

      vi.mocked(apiClient.get)
        .mockResolvedValueOnce({
          data: {
            data: page1Alerts,
            meta: { page: 1, totalPages: 2 },
          },
        })
        .mockResolvedValueOnce({
          data: {
            data: page2Alerts,
            meta: { page: 2, totalPages: 2 },
          },
        });

      const result = await alertService.getAll();

      expect(result).toHaveLength(4);
      expect(result).toEqual([...page1Alerts, ...page2Alerts]);
      expect(apiClient.get).toHaveBeenCalledTimes(2);
      expect(apiClient.get).toHaveBeenNthCalledWith(1, "/alerts", {
        params: { page: 1, limit: 100 },
      });
      expect(apiClient.get).toHaveBeenNthCalledWith(2, "/alerts", {
        params: { page: 2, limit: 100 },
      });
    });

    it("should fetch all pages when pagination meta exists (3 pages)", async () => {
      const page1Alerts = [{ id: "1" }, { id: "2" }];
      const page2Alerts = [{ id: "3" }, { id: "4" }];
      const page3Alerts = [{ id: "5" }];

      vi.mocked(apiClient.get)
        .mockResolvedValueOnce({
          data: {
            data: page1Alerts,
            meta: { page: 1, totalPages: 3 },
          },
        })
        .mockResolvedValueOnce({
          data: {
            data: page2Alerts,
            meta: { page: 2, totalPages: 3 },
          },
        })
        .mockResolvedValueOnce({
          data: {
            data: page3Alerts,
            meta: { page: 3, totalPages: 3 },
          },
        });

      const result = await alertService.getAll();

      expect(result).toHaveLength(5);
      expect(result).toEqual([...page1Alerts, ...page2Alerts, ...page3Alerts]);
      expect(apiClient.get).toHaveBeenCalledTimes(3);
    });

    it("should deduplicate alerts when duplicates exist across pages", async () => {
      const page1Alerts = [
        { id: "1", message: "Alert 1", isResolved: false },
        { id: "2", message: "Alert 2", isResolved: false },
      ];
      const page2Alerts = [
        { id: "2", message: "Alert 2 duplicate", isResolved: false }, // Duplicate ID
        { id: "3", message: "Alert 3", isResolved: false },
      ];

      vi.mocked(apiClient.get)
        .mockResolvedValueOnce({
          data: {
            data: page1Alerts,
            meta: { page: 1, totalPages: 2 },
          },
        })
        .mockResolvedValueOnce({
          data: {
            data: page2Alerts,
            meta: { page: 2, totalPages: 2 },
          },
        });

      const result = await alertService.getAll();

      // Should have 3 unique alerts (id 2 deduplicated)
      expect(result).toHaveLength(3);
      expect(result).toEqual([
        { id: "1", message: "Alert 1", isResolved: false },
        { id: "2", message: "Alert 2", isResolved: false },
        { id: "3", message: "Alert 3", isResolved: false },
      ]);
      expect(apiClient.get).toHaveBeenCalledTimes(2);
    });

    it("should deduplicate when multiple duplicates exist across pages", async () => {
      const page1Alerts = [
        { id: "1", message: "Alert 1", isResolved: false },
        { id: "2", message: "Alert 2", isResolved: false },
        { id: "3", message: "Alert 3", isResolved: false },
      ];
      const page2Alerts = [
        { id: "2", message: "Alert 2 duplicate", isResolved: false },
        { id: "3", message: "Alert 3 duplicate", isResolved: false },
        { id: "4", message: "Alert 4", isResolved: false },
      ];
      const page3Alerts = [
        { id: "3", message: "Alert 3 duplicate again", isResolved: false },
        { id: "4", message: "Alert 4 duplicate", isResolved: false },
        { id: "5", message: "Alert 5", isResolved: false },
      ];

      vi.mocked(apiClient.get)
        .mockResolvedValueOnce({
          data: {
            data: page1Alerts,
            meta: { page: 1, totalPages: 3 },
          },
        })
        .mockResolvedValueOnce({
          data: {
            data: page2Alerts,
            meta: { page: 2, totalPages: 3 },
          },
        })
        .mockResolvedValueOnce({
          data: {
            data: page3Alerts,
            meta: { page: 3, totalPages: 3 },
          },
        });

      const result = await alertService.getAll();

      // Should have 5 unique alerts (1,2,3,4,5)
      expect(result).toHaveLength(5);
      expect(result).toEqual([
        { id: "1", message: "Alert 1", isResolved: false },
        { id: "2", message: "Alert 2", isResolved: false },
        { id: "3", message: "Alert 3", isResolved: false },
        { id: "4", message: "Alert 4", isResolved: false },
        { id: "5", message: "Alert 5", isResolved: false },
      ]);
      expect(apiClient.get).toHaveBeenCalledTimes(3);
    });

    it("should handle duplicate IDs within the same page", async () => {
      const mockAlerts = [
        { id: "1", message: "Alert 1", isResolved: false },
        { id: "1", message: "Alert 1 duplicate", isResolved: false }, // Duplicate within same page
        { id: "2", message: "Alert 2", isResolved: false },
      ];

      vi.mocked(apiClient.get).mockResolvedValue({
        data: mockAlerts,
      });

      const result = await alertService.getAll();

      // Should have 2 unique alerts (id 1 deduplicated)
      expect(result).toHaveLength(2);
      expect(result).toEqual([
        { id: "1", message: "Alert 1", isResolved: false },
        { id: "2", message: "Alert 2", isResolved: false },
      ]);
      expect(apiClient.get).toHaveBeenCalledTimes(1);
    });

    it("should handle duplicate IDs across all pages with mixed order", async () => {
      const page1Alerts = [
        { id: "3", message: "Alert 3", isResolved: false },
        { id: "1", message: "Alert 1", isResolved: false },
      ];
      const page2Alerts = [
        { id: "2", message: "Alert 2", isResolved: false },
        { id: "3", message: "Alert 3 duplicate", isResolved: false },
        { id: "4", message: "Alert 4", isResolved: false },
      ];

      vi.mocked(apiClient.get)
        .mockResolvedValueOnce({
          data: {
            data: page1Alerts,
            meta: { page: 1, totalPages: 2 },
          },
        })
        .mockResolvedValueOnce({
          data: {
            data: page2Alerts,
            meta: { page: 2, totalPages: 2 },
          },
        });

      const result = await alertService.getAll();

      // Should preserve order from first occurrence
      expect(result).toHaveLength(4);
      expect(result).toEqual([
        { id: "3", message: "Alert 3", isResolved: false },
        { id: "1", message: "Alert 1", isResolved: false },
        { id: "2", message: "Alert 2", isResolved: false },
        { id: "4", message: "Alert 4", isResolved: false },
      ]);
    });

    it("should fetch all 10 pages with deduplication", async () => {
      const mockPages = [];
      for (let i = 1; i <= 10; i++) {
        mockPages.push({
          data: {
            data: [{ id: `${i}` }],
            meta: { page: i, totalPages: 10 },
          },
        });
      }

      for (let i = 0; i < 10; i++) {
        vi.mocked(apiClient.get).mockResolvedValueOnce(mockPages[i]);
      }

      const result = await alertService.getAll();

      expect(result).toHaveLength(10);
      expect(apiClient.get).toHaveBeenCalledTimes(10);
      for (let i = 1; i <= 10; i++) {
        expect(apiClient.get).toHaveBeenCalledWith("/alerts", {
          params: { page: i, limit: 100 },
        });
      }
    });

    it("should handle nested data structure with pagination", async () => {
      const mockAlerts = [{ id: "1", isResolved: false }];

      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          data: { data: mockAlerts },
          meta: { page: 1, totalPages: 1 },
        },
      });

      const result = await alertService.getAll();

      expect(result).toEqual(mockAlerts);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts", {
        params: { page: 1, limit: 100 },
      });
      expect(apiClient.get).toHaveBeenCalledTimes(1);
    });

    it("should handle meta at root level", async () => {
      const mockAlerts = [{ id: "1" }];
      const mockAlertsPage2 = [{ id: "2" }];

      vi.mocked(apiClient.get)
        .mockResolvedValueOnce({
          data: {
            data: mockAlerts,
            meta: { page: 1, totalPages: 2 },
          },
        })
        .mockResolvedValueOnce({
          data: {
            data: mockAlertsPage2,
            meta: { page: 2, totalPages: 2 },
          },
        });

      const result = await alertService.getAll();

      expect(result).toEqual([...mockAlerts, ...mockAlertsPage2]);
      expect(result).toHaveLength(2);
      expect(apiClient.get).toHaveBeenCalledTimes(2);
    });

    it("should handle meta in data.meta (nested)", async () => {
      const mockAlerts = [{ id: "1" }];

      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          data: {
            data: mockAlerts,
            meta: { page: 1, totalPages: 1 },
          },
        },
      });

      const result = await alertService.getAll();

      expect(result).toEqual(mockAlerts);
      expect(apiClient.get).toHaveBeenCalledTimes(1);
    });

    it("should return first page only when meta.totalPages is 0", async () => {
      const mockAlerts = [{ id: "1" }];

      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          data: mockAlerts,
          meta: { page: 1, totalPages: 0 },
        },
      });

      const result = await alertService.getAll();

      expect(result).toEqual(mockAlerts);
      expect(apiClient.get).toHaveBeenCalledTimes(1);
    });

    it("should return first page only when meta.totalPages is 1", async () => {
      const mockAlerts = [{ id: "1" }];

      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          data: mockAlerts,
          meta: { page: 1, totalPages: 1 },
        },
      });

      const result = await alertService.getAll();

      expect(result).toEqual(mockAlerts);
      expect(apiClient.get).toHaveBeenCalledTimes(1);
    });

    it("should handle null meta", async () => {
      const mockAlerts = [{ id: "1" }];

      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          data: mockAlerts,
          meta: null,
        },
      });

      const result = await alertService.getAll();

      expect(result).toEqual(mockAlerts);
      expect(apiClient.get).toHaveBeenCalledTimes(1);
    });

    it("should handle undefined meta", async () => {
      const mockAlerts = [{ id: "1" }];

      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          data: mockAlerts,
          meta: undefined,
        },
      });

      const result = await alertService.getAll();

      expect(result).toEqual(mockAlerts);
      expect(apiClient.get).toHaveBeenCalledTimes(1);
    });

    it("should return empty array when response data is null", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: null });

      const result = await alertService.getAll();

      expect(result).toEqual([]);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts", {
        params: { page: 1, limit: 100 },
      });
    });

    it("should return empty array when response data is empty array", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: [] });

      const result = await alertService.getAll();

      expect(result).toEqual([]);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts", {
        params: { page: 1, limit: 100 },
      });
    });

    it("should handle API error when getting all alerts", async () => {
      const error = new Error("Network error");
      vi.mocked(apiClient.get).mockRejectedValue(error);

      await expect(alertService.getAll()).rejects.toThrow("Network error");
      expect(apiClient.get).toHaveBeenCalledWith("/alerts", {
        params: { page: 1, limit: 100 },
      });
    });

    it("should handle 500 error from server", async () => {
      const error = {
        response: { status: 500, data: { message: "Server error" } },
      };
      vi.mocked(apiClient.get).mockRejectedValue(error);

      await expect(alertService.getAll()).rejects.toMatchObject(error);
    });

    it("should handle response with non-array data", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: { message: "Error", status: "failed" },
      });

      const result = await alertService.getAll();

      expect(result).toEqual([]);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts", {
        params: { page: 1, limit: 100 },
      });
    });

    it("should handle data.data as null", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: { data: null },
      });

      const result = await alertService.getAll();

      expect(result).toEqual([]);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts", {
        params: { page: 1, limit: 100 },
      });
    });

    it("should handle empty array when data.data is empty array", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: { data: [] },
      });

      const result = await alertService.getAll();

      expect(result).toEqual([]);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts", {
        params: { page: 1, limit: 100 },
      });
    });

    it("should deduplicate empty arrays gracefully", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: [] });

      const result = await alertService.getAll();

      expect(result).toEqual([]);
      expect(apiClient.get).toHaveBeenCalledTimes(1);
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

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockAlerts });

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

      vi.mocked(apiClient.get).mockResolvedValue({
        data: { data: mockAlerts },
      });

      const result = await alertService.getUnresolved();

      expect(result).toHaveLength(1);
      expect(result[0].isResolved).toBe(false);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts/unresolved");
    });

    it("should handle deeply nested data structure for unresolved alerts", async () => {
      const mockAlerts = [
        {
          id: "1",
          type: "bin_full",
          isResolved: false,
          message: "Bin is full",
        },
      ];

      vi.mocked(apiClient.get).mockResolvedValue({
        data: { data: { data: mockAlerts } },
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

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockAlerts });

      const result = await alertService.getUnresolved();

      expect(result).toEqual([]);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts/unresolved");
    });

    it("should return empty array when response data is null", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: null });

      const result = await alertService.getUnresolved();

      expect(result).toEqual([]);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts/unresolved");
    });

    it("should return empty array when response data is empty array", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: [] });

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

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockAlerts });

      const result = await alertService.getUnresolved();

      expect(result.every((alert) => !alert.isResolved)).toBe(true);
      expect(result).toHaveLength(2);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts/unresolved");
    });

    it("should handle API error when getting unresolved alerts", async () => {
      const error = new Error("Network error");
      vi.mocked(apiClient.get).mockRejectedValue(error);

      await expect(alertService.getUnresolved()).rejects.toThrow(
        "Network error",
      );
      expect(apiClient.get).toHaveBeenCalledWith("/alerts/unresolved");
    });

    it("should handle response with data.data as null", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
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

      vi.mocked(apiClient.patch).mockResolvedValue({
        data: { data: mockResolvedAlert },
      });

      const result = await alertService.resolve(alertId);

      expect(result).toEqual(mockResolvedAlert);
      expect(apiClient.patch).toHaveBeenCalledWith(
        `/alerts/${alertId}/resolve`,
        {},
      );
      expect(apiClient.patch).toHaveBeenCalledTimes(1);
    });

    it("should resolve an alert successfully when response data is direct", async () => {
      const mockResolvedAlert = {
        id: alertId,
        isResolved: true,
        resolvedAt: new Date().toISOString(),
      };

      vi.mocked(apiClient.patch).mockResolvedValue({
        data: mockResolvedAlert,
      });

      const result = await alertService.resolve(alertId);

      expect(result).toEqual(mockResolvedAlert);
      expect(apiClient.patch).toHaveBeenCalledWith(
        `/alerts/${alertId}/resolve`,
        {},
      );
    });

    it("should handle deeply nested response data", async () => {
      const mockResolvedAlert = {
        id: alertId,
        isResolved: true,
        resolvedAt: new Date().toISOString(),
      };

      vi.mocked(apiClient.patch).mockResolvedValue({
        data: { data: { data: mockResolvedAlert } },
      });

      const result = await alertService.resolve(alertId);

      expect(result).toEqual(mockResolvedAlert);
      expect(apiClient.patch).toHaveBeenCalledWith(
        `/alerts/${alertId}/resolve`,
        {},
      );
    });

    it("should handle resolving an already resolved alert", async () => {
      const mockResolvedAlert = {
        id: alertId,
        isResolved: true,
        resolvedAt: new Date().toISOString(),
      };

      vi.mocked(apiClient.patch).mockResolvedValue({
        data: { data: mockResolvedAlert },
      });

      const result = await alertService.resolve(alertId);

      expect(result.isResolved).toBe(true);
      expect(apiClient.patch).toHaveBeenCalledWith(
        `/alerts/${alertId}/resolve`,
        {},
      );
    });

    it("should handle 404 error when resolving non-existent alert", async () => {
      const error = {
        response: {
          status: 404,
          data: { message: "Alert not found" },
        },
      };
      vi.mocked(apiClient.patch).mockRejectedValue(error);

      await expect(alertService.resolve("999")).rejects.toMatchObject(error);
      expect(apiClient.patch).toHaveBeenCalledWith("/alerts/999/resolve", {});
    });

    it("should handle network error when resolving", async () => {
      const error = new Error("Network timeout");
      vi.mocked(apiClient.patch).mockRejectedValue(error);

      await expect(alertService.resolve(alertId)).rejects.toThrow(
        "Network timeout",
      );
      expect(apiClient.patch).toHaveBeenCalledWith(
        `/alerts/${alertId}/resolve`,
        {},
      );
    });

    it("should handle 403 error when user is not authorized", async () => {
      const error = {
        response: {
          status: 403,
          data: { message: "Unauthorized to resolve this alert" },
        },
      };
      vi.mocked(apiClient.patch).mockRejectedValue(error);

      await expect(alertService.resolve(alertId)).rejects.toMatchObject(error);
      expect(apiClient.patch).toHaveBeenCalledWith(
        `/alerts/${alertId}/resolve`,
        {},
      );
    });

    it("should handle empty response data", async () => {
      vi.mocked(apiClient.patch).mockResolvedValue({ data: null });

      const result = await alertService.resolve(alertId);

      expect(result).toBeNull();
      expect(apiClient.patch).toHaveBeenCalledWith(
        `/alerts/${alertId}/resolve`,
        {},
      );
    });

    it("should handle response with undefined data", async () => {
      vi.mocked(apiClient.patch).mockResolvedValue({ data: undefined });

      const result = await alertService.resolve(alertId);

      expect(result).toBeUndefined();
      expect(apiClient.patch).toHaveBeenCalledWith(
        `/alerts/${alertId}/resolve`,
        {},
      );
    });
  });

  describe("unwrapList helper edge cases", () => {
    it("should return empty array when response has non-array data", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: { message: "Error", status: "failed" },
      });

      const result = await alertService.getAll();

      expect(result).toEqual([]);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts", {
        params: { page: 1, limit: 100 },
      });
    });

    it("should return empty array when data.data is not an array", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: { data: { message: "Error" } },
      });

      const result = await alertService.getAll();

      expect(result).toEqual([]);
      expect(apiClient.get).toHaveBeenCalledWith("/alerts", {
        params: { page: 1, limit: 100 },
      });
    });

    it("should handle empty array", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: [] });

      const result = await alertService.getAll();

      expect(result).toEqual([]);
    });
  });

  describe("unwrapOne helper edge cases", () => {
    it("should handle response with data.data.data structure", async () => {
      const mockResolvedAlert = {
        id: "123",
        isResolved: true,
      };

      vi.mocked(apiClient.patch).mockResolvedValue({
        data: { data: { data: mockResolvedAlert } },
      });

      const result = await alertService.resolve("123");

      expect(result).toEqual(mockResolvedAlert);
    });

    it("should handle response with data.data structure", async () => {
      const mockResolvedAlert = {
        id: "123",
        isResolved: true,
      };

      vi.mocked(apiClient.patch).mockResolvedValue({
        data: { data: mockResolvedAlert },
      });

      const result = await alertService.resolve("123");

      expect(result).toEqual(mockResolvedAlert);
    });

    it("should handle direct response", async () => {
      const mockResolvedAlert = {
        id: "123",
        isResolved: true,
      };

      vi.mocked(apiClient.patch).mockResolvedValue({
        data: mockResolvedAlert,
      });

      const result = await alertService.resolve("123");

      expect(result).toEqual(mockResolvedAlert);
    });

    it("should handle null response", async () => {
      vi.mocked(apiClient.patch).mockResolvedValue({ data: null });

      const result = await alertService.resolve("123");

      expect(result).toBeNull();
    });

    it("should handle undefined response", async () => {
      vi.mocked(apiClient.patch).mockResolvedValue({ data: undefined });

      const result = await alertService.resolve("123");

      expect(result).toBeUndefined();
    });
  });

  describe("unwrapMeta helper", () => {
    it("should extract meta from root level and fetch all pages", async () => {
      const mockAlerts = [{ id: "1" }];
      const mockAlertsPage2 = [{ id: "2" }];

      vi.mocked(apiClient.get)
        .mockResolvedValueOnce({
          data: {
            data: mockAlerts,
            meta: { page: 1, totalPages: 2 },
          },
        })
        .mockResolvedValueOnce({
          data: {
            data: mockAlertsPage2,
            meta: { page: 2, totalPages: 2 },
          },
        });

      const result = await alertService.getAll();

      expect(result).toEqual([...mockAlerts, ...mockAlertsPage2]);
      expect(result).toHaveLength(2);
      expect(apiClient.get).toHaveBeenCalledTimes(2);
    });

    it("should extract meta from data.meta level", async () => {
      const mockAlerts = [{ id: "1" }];

      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          data: {
            data: mockAlerts,
            meta: { page: 1, totalPages: 1 },
          },
        },
      });

      const result = await alertService.getAll();

      expect(result).toEqual(mockAlerts);
      expect(apiClient.get).toHaveBeenCalledTimes(1);
    });

    it("should handle meta with string values (convert to number)", async () => {
      const mockAlerts = [{ id: "1" }];

      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          data: mockAlerts,
          meta: { page: "1", totalPages: "1" },
        },
      });

      const result = await alertService.getAll();

      expect(result).toEqual(mockAlerts);
      expect(apiClient.get).toHaveBeenCalledTimes(1);
    });

    it("should return null meta when not present", async () => {
      const mockAlerts = [{ id: "1" }];

      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          data: mockAlerts,
        },
      });

      const result = await alertService.getAll();

      expect(result).toEqual(mockAlerts);
      expect(apiClient.get).toHaveBeenCalledTimes(1);
    });

    it("should handle meta with missing totalPages", async () => {
      const mockAlerts = [{ id: "1" }];

      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          data: mockAlerts,
          meta: { page: 1 },
        },
      });

      const result = await alertService.getAll();

      expect(result).toEqual(mockAlerts);
      expect(apiClient.get).toHaveBeenCalledTimes(1);
    });

    it("should handle meta with missing page", async () => {
      const mockAlerts = [{ id: "1" }];

      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          data: mockAlerts,
          meta: { totalPages: 1 },
        },
      });

      const result = await alertService.getAll();

      expect(result).toEqual(mockAlerts);
      expect(apiClient.get).toHaveBeenCalledTimes(1);
    });
  });

  describe("Large dataset and deduplication", () => {
    it("should fetch and deduplicate 500 alerts (5 pages of 100)", async () => {
      const pageSize = 100;
      const totalPages = 5;
      const totalAlerts = 500;

      // Mock each page with unique IDs
      for (let page = 1; page <= totalPages; page++) {
        const alerts = [];
        const startId = (page - 1) * pageSize + 1;
        for (let i = 0; i < pageSize; i++) {
          alerts.push({
            id: `${startId + i}`,
            message: `Alert ${startId + i}`,
          });
        }

        vi.mocked(apiClient.get).mockResolvedValueOnce({
          data: {
            data: alerts,
            meta: { page, totalPages },
          },
        });
      }

      const result = await alertService.getAll();

      expect(result).toHaveLength(totalAlerts);
      expect(apiClient.get).toHaveBeenCalledTimes(totalPages);
      // All IDs should be unique
      const ids = new Set(result.map((a) => a.id));
      expect(ids.size).toBe(totalAlerts);
    });

    it("should handle duplicates in large dataset", async () => {
      const page1Alerts = [];
      const page2Alerts = [];

      // Page 1: IDs 1-100
      for (let i = 1; i <= 100; i++) {
        page1Alerts.push({ id: `${i}`, message: `Alert ${i}` });
      }

      // Page 2: IDs 50-149 (50 duplicates, 50 new)
      for (let i = 50; i <= 149; i++) {
        page2Alerts.push({ id: `${i}`, message: `Alert ${i} duplicate` });
      }

      vi.mocked(apiClient.get)
        .mockResolvedValueOnce({
          data: {
            data: page1Alerts,
            meta: { page: 1, totalPages: 2 },
          },
        })
        .mockResolvedValueOnce({
          data: {
            data: page2Alerts,
            meta: { page: 2, totalPages: 2 },
          },
        });

      const result = await alertService.getAll();

      // Should have 149 unique alerts (1-149)
      expect(result).toHaveLength(149);
      const ids = new Set(result.map((a) => a.id));
      expect(ids.size).toBe(149);
      expect(apiClient.get).toHaveBeenCalledTimes(2);
    });

    it("should handle duplicates across 10 pages", async () => {
      const totalPages = 10;
      const allExpectedIds = new Set<string>();

      for (let page = 1; page <= totalPages; page++) {
        const alerts = [];
        // Each page has 10 items with IDs overlapping with previous pages
        const startId = page;
        for (let i = 0; i < 10; i++) {
          const id = `${startId + i}`;
          alerts.push({ id, message: `Alert ${id}` });
          allExpectedIds.add(id);
        }

        vi.mocked(apiClient.get).mockResolvedValueOnce({
          data: {
            data: alerts,
            meta: { page, totalPages },
          },
        });
      }

      const result = await alertService.getAll();

      // Should have unique IDs across all pages
      expect(result.length).toBe(allExpectedIds.size);
      const resultIds = new Set(result.map((a) => a.id));
      expect(resultIds.size).toBe(allExpectedIds.size);
      expect(apiClient.get).toHaveBeenCalledTimes(totalPages);
    });
  });
});
