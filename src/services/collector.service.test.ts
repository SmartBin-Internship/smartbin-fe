import { describe, it, expect, vi, beforeEach } from "vitest";
import { collectorService } from "./collector.service";
import apiClient from "../lib/api";

vi.mock("../lib/api", () => ({
  default: {
    get: vi.fn(),
  },
}));

describe("collectorService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Suppress console.error for cleaner test output
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  describe("getMyCollections", () => {
    const mockLogs = [
      {
        id: "1",
        binId: "1",
        collectorId: "c1",
        collectedAt: "2024-01-01",
        collector: {
          id: "c1",
          name: "Collector 1",
          email: "c1@smartbin.io",
          phone: "1234567890",
        },
      },
      {
        id: "2",
        binId: "2",
        collectorId: "c1",
        collectedAt: "2024-01-02",
        collector: {
          id: "c1",
          name: "Collector 1",
          email: "c1@smartbin.io",
          phone: "1234567890",
        },
      },
    ];

    it("should fetch collection logs when response is a direct array", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockLogs });

      const result = await collectorService.getMyCollections();

      expect(result).toEqual(mockLogs);
      expect(apiClient.get).toHaveBeenCalledWith("/collectors/logs");
    });

    it("should fetch collection logs when nested under data", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: { data: mockLogs } });

      const result = await collectorService.getMyCollections();

      expect(result).toEqual(mockLogs);
      expect(apiClient.get).toHaveBeenCalledWith("/collectors/logs");
    });

    it("should fetch collection logs when nested under data.data", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: { success: true, data: { data: mockLogs } },
      });

      const result = await collectorService.getMyCollections();

      expect(result).toEqual(mockLogs);
      expect(apiClient.get).toHaveBeenCalledWith("/collectors/logs");
    });

    it("should preserve collector.phone from the API response", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockLogs });

      const result = await collectorService.getMyCollections();

      expect(result[0].collector?.phone).toBe("1234567890");
      expect(result[1].collector?.phone).toBe("1234567890");
    });

    it("should return an empty array when response.data is null", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: null });

      const result = await collectorService.getMyCollections();

      expect(result).toEqual([]);
    });

    it("should return an empty array when response.data is an unexpected shape", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: { foo: "bar" },
      });

      const result = await collectorService.getMyCollections();

      expect(result).toEqual([]);
    });

    it("should return an empty array when nested data is not an array", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: { data: { notAnArray: true } },
      });

      const result = await collectorService.getMyCollections();

      expect(result).toEqual([]);
    });

    it("should propagate API errors", async () => {
      const error = new Error("Network error");
      vi.mocked(apiClient.get).mockRejectedValue(error);

      await expect(collectorService.getMyCollections()).rejects.toThrow(
        "Network error",
      );
      expect(apiClient.get).toHaveBeenCalledWith("/collectors/logs");
    });
  });
});
