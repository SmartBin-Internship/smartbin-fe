import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "../lib/api";
import {
  sensorReadingService,
  type SensorReading,
} from "./sensor-reading.service";

vi.mock("../lib/api", () => ({
  apiClient: {
    get: vi.fn(),
  },
}));

const mockReadings: SensorReading[] = [
  {
    id: "reading-1",
    binId: "bin-1",
    fillLevelPct: 72,
    batteryPct: 88,
    rssi: -61,
    snr: 9.5,
    recordedAt: "2026-09-23T08:00:00.000Z",
  },
];

describe("sensorReadingService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe("findByBin", () => {
    it("fetches readings with the default limit", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          statusCode: 200,
          message: "OK",
          data: mockReadings,
        },
      });

      await expect(sensorReadingService.findByBin("bin-1")).resolves.toEqual(
        mockReadings,
      );
      expect(apiClient.get).toHaveBeenCalledWith("/sensor-readings/bin/bin-1", {
        params: { limit: 50 },
        signal: undefined,
      });
    });

    it("uses a custom limit and forwards the abort signal", async () => {
      const controller = new AbortController();
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          statusCode: 200,
          message: "OK",
          data: mockReadings,
        },
      });

      await sensorReadingService.findByBin("bin-2", 10, controller.signal);

      expect(apiClient.get).toHaveBeenCalledWith("/sensor-readings/bin/bin-2", {
        params: { limit: 10 },
        signal: controller.signal,
      });
    });

    it("returns an empty array when the response data is null", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          statusCode: 200,
          message: "OK",
          data: null,
        },
      });

      await expect(sensorReadingService.findByBin("bin-1")).resolves.toEqual(
        [],
      );
    });

    it("throws the API message when the response is unsuccessful", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: false,
          statusCode: 500,
          message: "Failed to fetch sensor readings",
          data: [],
        },
      });

      await expect(sensorReadingService.findByBin("bin-1")).rejects.toThrow(
        "Failed to fetch sensor readings",
      );
    });

    it("falls back to the default error when an unsuccessful response has no message", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: false,
          statusCode: 500,
          message: "",
          data: [],
        },
      });

      await expect(sensorReadingService.findByBin("bin-1")).rejects.toThrow(
        "Failed to fetch sensor readings",
      );
    });

    it("propagates transport errors", async () => {
      const error = new Error("Network error");
      vi.mocked(apiClient.get).mockRejectedValue(error);

      await expect(sensorReadingService.findByBin("bin-1")).rejects.toThrow(
        "Network error",
      );
    });
  });
});
