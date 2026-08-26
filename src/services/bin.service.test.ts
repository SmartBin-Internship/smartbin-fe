import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { binService, toBinCard } from "./bin.service";
import { apiClient } from "../lib/api";

vi.mock("../lib/api", () => ({
  apiClient: {
    get: vi.fn(),
  },
}));

describe("binService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe("getAll", () => {
    it("should get all bins successfully", async () => {
      const mockBins = [
        { id: "1", name: "Bin 1", locationName: "Location 1" },
        { id: "2", name: "Bin 2", locationName: "Location 2" },
      ];

      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          data: mockBins,
        },
      });

      const result = await binService.getAll();

      expect(result).toEqual(mockBins);
      expect(apiClient.get).toHaveBeenCalledWith("/bins", {
        signal: undefined,
      });
    });

    it("should throw error when response is unsuccessful", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: false,
          message: "Failed to fetch bins",
        },
      });

      await expect(binService.getAll()).rejects.toThrow("Failed to fetch bins");
    });

    it("should handle API error", async () => {
      const error = new Error("Network error");
      vi.mocked(apiClient.get).mockRejectedValue(error);

      await expect(binService.getAll()).rejects.toThrow("Network error");
    });
  });

  describe("getById", () => {
    it("should get bin by id successfully", async () => {
      const mockBin = { id: "1", name: "Bin 1", locationName: "Location 1" };

      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          data: mockBin,
        },
      });

      const result = await binService.getById("1");

      expect(result).toEqual(mockBin);
      expect(apiClient.get).toHaveBeenCalledWith("/bins/1", {
        signal: undefined,
      });
    });

    it("should throw error when bin not found", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: false,
          message: "Bin not found",
          data: null,
        },
      });

      await expect(binService.getById("999")).rejects.toThrow("Bin not found");
    });
  });

  describe("getCards", () => {
    it("should convert bins to cards successfully", async () => {
      const mockBins = [
        {
          id: "1",
          name: "Bin 1",
          locationName: "Location 1",
          status: {
            fillLevelPct: 85,
            batteryPct: 75,
            recordedAt: new Date().toISOString(),
            status: "online",
          },
          criticalThreshold: 90,
          warningThreshold: 80,
          latitude: 10.123,
          longitude: 104.456,
        },
      ];

      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          data: mockBins,
        },
      });

      const result = await binService.getCards();

      expect(result).toHaveLength(1);
      expect(result[0].status).toBe("warning");
      expect(result[0].actionRequired).toBe(true);
    });
  });

  describe("toBinCard", () => {
    it("should convert online bin with high fill to full", () => {
      const bin: any = {
        id: "1",
        name: "Bin 1",
        locationName: "Location 1",
        status: {
          fillLevelPct: 95,
          batteryPct: 80,
          recordedAt: new Date().toISOString(),
          status: "online",
        },
        criticalThreshold: 90,
        warningThreshold: 80,
        latitude: 10.123,
        longitude: 104.456,
      };

      const card = toBinCard(bin);
      expect(card.status).toBe("full");
      expect(card.actionRequired).toBe(true);
    });

    it("should handle null status as offline", () => {
      const bin: any = {
        id: "1",
        name: "Bin 1",
        locationName: "Location 1",
        status: null,
      };

      const card = toBinCard(bin);
      expect(card.status).toBe("offline");
      expect(card.fill).toBeNull();
      expect(card.battery).toBeNull();
      expect(card.lastUpdated).toBe("—");
    });
  });
});
