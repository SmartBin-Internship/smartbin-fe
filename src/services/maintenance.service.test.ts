import { describe, it, expect, vi, beforeEach } from "vitest";
import { maintenanceService } from "./maintenance.service";
import { apiClient } from "../lib/api";

vi.mock("../lib/api", () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

describe("maintenanceService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getAll", () => {
    it("should fetch all maintenance requests successfully", async () => {
      const mockRequests = [
        { id: "1", title: "Fix bin 1", status: "pending" },
        { id: "2", title: "Fix bin 2", status: "completed" },
      ];

      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          data: mockRequests,
        },
      });

      const result = await maintenanceService.getAll();

      expect(result).toEqual(mockRequests);
      expect(apiClient.get).toHaveBeenCalledWith("/maintenance-requests");
    });

    it("should throw error when response is unsuccessful", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: false,
          message: "Failed to load requests",
        },
      });

      await expect(maintenanceService.getAll()).rejects.toThrow(
        "Failed to load requests",
      );
    });

    it("should return empty array when data is null", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          data: null,
        },
      });

      const result = await maintenanceService.getAll();
      expect(result).toEqual([]);
    });

    it("should handle API error", async () => {
      const error = new Error("Network error");
      vi.mocked(apiClient.get).mockRejectedValue(error);

      await expect(maintenanceService.getAll()).rejects.toThrow(
        "Network error",
      );
    });

    it("should throw fallback message when message is empty", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: { success: false, message: "" },
      });

      await expect(maintenanceService.getAll()).rejects.toThrow(
        "Failed to load requests",
      );
    });
  });

  describe("getByBin", () => {
    it("should request with binId param and filter out other bins", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          data: [
            { id: "1", binId: "bin-a" },
            { id: "2", binId: "bin-b" },
            { id: "3", binId: "bin-a" },
          ],
        },
      });

      const result = await maintenanceService.getByBin("bin-a");

      expect(result.map((r) => r.id)).toEqual(["1", "3"]);
      expect(apiClient.get).toHaveBeenCalledWith("/maintenance-requests", {
        params: { binId: "bin-a" },
      });
    });

    it("should cap results at the given limit", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          data: Array.from({ length: 5 }, (_, i) => ({
            id: String(i),
            binId: "bin-a",
          })),
        },
      });

      const result = await maintenanceService.getByBin("bin-a", 2);

      expect(result.map((r) => r.id)).toEqual(["0", "1"]);
    });

    it("should default the limit to 20", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          data: Array.from({ length: 25 }, (_, i) => ({
            id: String(i),
            binId: "bin-a",
          })),
        },
      });

      const result = await maintenanceService.getByBin("bin-a");

      expect(result).toHaveLength(20);
    });

    it("should return empty array when data is null", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: { success: true, data: null },
      });

      await expect(maintenanceService.getByBin("bin-a")).resolves.toEqual([]);
    });

    it("should throw server message when response is unsuccessful", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: { success: false, message: "Bin not found" },
      });

      await expect(maintenanceService.getByBin("bin-a")).rejects.toThrow(
        "Bin not found",
      );
    });

    it("should throw fallback message when message is empty", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: { success: false, message: "" },
      });

      await expect(maintenanceService.getByBin("bin-a")).rejects.toThrow(
        "Failed to load requests",
      );
    });
  });

  describe("create", () => {
    // FIXED: Added issueType field which was missing
    const mockPayload = {
      binId: "1",
      title: "Fix bin",
      description: "Broken sensor",
      priority: "high" as const,
      issueType: "sensor" as const, // ✅ This was the missing field!
    };

    it("should create maintenance request successfully", async () => {
      const mockResponse = {
        id: "1",
        ...mockPayload,
        status: "pending",
        createdAt: new Date().toISOString(),
      };

      vi.mocked(apiClient.post).mockResolvedValue({
        data: {
          success: true,
          data: mockResponse,
        },
      });

      const result = await maintenanceService.create(mockPayload);

      expect(result).toEqual(mockResponse);
      expect(apiClient.post).toHaveBeenCalledWith(
        "/maintenance-requests",
        mockPayload,
      );
    });

    it("should throw error when creation fails", async () => {
      vi.mocked(apiClient.post).mockResolvedValue({
        data: {
          success: false,
          message: "Failed to create request",
        },
      });

      await expect(maintenanceService.create(mockPayload)).rejects.toThrow(
        "Failed to create request",
      );
    });

    it("should throw error when data is null", async () => {
      vi.mocked(apiClient.post).mockResolvedValue({
        data: {
          success: true,
          data: null,
        },
      });

      await expect(maintenanceService.create(mockPayload)).rejects.toThrow(
        "Failed to create request",
      );
    });

    it("should handle API error", async () => {
      const error = new Error("Network error");
      vi.mocked(apiClient.post).mockRejectedValue(error);

      await expect(maintenanceService.create(mockPayload)).rejects.toThrow(
        "Network error",
      );
    });
  });
});
