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

    it("should return available when fill is below the warning threshold", () => {
      const bin: any = {
        id: "1",
        name: "Bin 1",
        locationName: "Location 1",
        status: {
          fillLevelPct: 20,
          batteryPct: 90,
          recordedAt: new Date().toISOString(),
          status: "online",
        },
        criticalThreshold: 90,
        warningThreshold: 80,
      };

      const card = toBinCard(bin);
      expect(card.status).toBe("available");
      expect(card.actionRequired).toBe(false);
    });

    it("should fall back to default thresholds when none are provided", () => {
      const bin: any = {
        id: "1",
        name: "Bin 1",
        locationName: "Location 1",
        status: {
          fillLevelPct: 85,
          batteryPct: 50,
          recordedAt: new Date().toISOString(),
          status: "online",
        },
      };

      // 85 >= default warning (80) but < default critical (90)
      expect(toBinCard(bin).status).toBe("warning");
    });

    it("should treat an explicit offline api status as offline", () => {
      const bin: any = {
        id: "1",
        name: "Bin 1",
        locationName: "Location 1",
        status: {
          fillLevelPct: 10,
          batteryPct: 50,
          recordedAt: new Date().toISOString(),
          status: "offline",
        },
      };

      expect(toBinCard(bin).status).toBe("offline");
    });

    it("should fall back to bin name when locationName is missing", () => {
      const bin: any = {
        id: "1",
        name: "Bin 1",
        status: null,
        latitude: null,
        longitude: null,
      };

      const card = toBinCard(bin);
      expect(card.location).toBe("Bin 1");
      expect(card.latitude).toBeNull();
      expect(card.longitude).toBeNull();
    });
  });

  describe("formatTimeAgo (via toBinCard.lastUpdated)", () => {
    const makeBin = (recordedAt: string) =>
      ({
        id: "1",
        name: "Bin 1",
        locationName: "Location 1",
        status: {
          fillLevelPct: 10,
          batteryPct: 90,
          recordedAt,
          status: "online",
        },
      }) as any;

    it("formats minutes", () => {
      const at = new Date(Date.now() - 5 * 60_000).toISOString();
      expect(toBinCard(makeBin(at)).lastUpdated).toBe("5m ago");
    });

    it("formats hours", () => {
      const at = new Date(Date.now() - 3 * 60 * 60_000).toISOString();
      expect(toBinCard(makeBin(at)).lastUpdated).toBe("3h ago");
    });

    it("formats days", () => {
      const at = new Date(Date.now() - 2 * 24 * 60 * 60_000).toISOString();
      expect(toBinCard(makeBin(at)).lastUpdated).toBe("2d ago");
    });

    it("formats sub-minute as just now", () => {
      expect(toBinCard(makeBin(new Date().toISOString())).lastUpdated).toBe(
        "just now",
      );
    });
  });
});
