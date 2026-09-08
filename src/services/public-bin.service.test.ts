import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { publicBinService } from "./public-bin.service";
import { publicApi } from "../lib/publicApi";

vi.mock("../lib/publicApi", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/publicApi")>();
  return { ...actual, publicApi: { get: vi.fn() } };
});

const mockGet = vi.mocked(publicApi.get);

function respond(data: unknown) {
  mockGet.mockResolvedValue({
    data: { success: true, statusCode: 200, message: "Success", data },
  } as never);
}

const basePublicBin = {
  id: "uuid-1",
  name: "BIN-PP-001",
  locationName: "Central Market",
  latitude: 11.56,
  longitude: 104.92,
  status: "available" as const,
  fillLevelPct: 20,
  batteryPct: 90,
  recordedAt: new Date().toISOString(),
};

describe("publicBinService.getPublicBins", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.resetAllMocks());

  it("maps a public bin to the LiveMap Bin shape", async () => {
    respond([basePublicBin]);

    const [bin] = await publicBinService.getPublicBins();

    expect(mockGet).toHaveBeenCalledWith("/public/bins", { signal: undefined });
    expect(bin).toMatchObject({
      id: "BIN-PP-001",
      location: "Central Market",
      status: "available",
      fill: 20,
      battery: 90,
      position: [11.56, 104.92],
      actionRequired: false,
    });
    expect(bin.lastUpdated).toBe("just now");
  });

  it("omits position and battery when coordinates / telemetry are missing", async () => {
    respond([
      {
        ...basePublicBin,
        latitude: null,
        longitude: null,
        batteryPct: null,
        recordedAt: null,
      },
    ]);

    const [bin] = await publicBinService.getPublicBins();

    expect(bin.position).toBeUndefined();
    expect(bin.battery).toBeNull();
    expect(bin.lastUpdated).toBe("—");
  });

  it("flags action required for full / warning / offline bins", async () => {
    respond([
      { ...basePublicBin, status: "full" },
      { ...basePublicBin, status: "warning" },
      { ...basePublicBin, status: "offline" },
      { ...basePublicBin, status: "available" },
    ]);

    const bins = await publicBinService.getPublicBins();

    expect(bins.map((bin) => bin.actionRequired)).toEqual([
      true,
      true,
      true,
      false,
    ]);
  });

  it("falls back to the bin name / placeholder when location is blank", async () => {
    respond([
      { ...basePublicBin, locationName: null },
      { ...basePublicBin, name: "", locationName: null },
    ]);

    const [named, unnamed] = await publicBinService.getPublicBins();

    expect(named.location).toBe("BIN-PP-001");
    expect(unnamed.location).toBe("Unknown location");
    expect(unnamed.id).toBe("uuid-1");
  });

  it("formats the reading age relative to now", async () => {
    const minutesAgo = (minutes: number) =>
      new Date(Date.now() - minutes * 60_000).toISOString();

    respond([
      { ...basePublicBin, recordedAt: minutesAgo(5) },
      { ...basePublicBin, recordedAt: minutesAgo(90) },
      { ...basePublicBin, recordedAt: minutesAgo(60 * 24 * 3) },
    ]);

    const [mins, hours, days] = await publicBinService.getPublicBins();

    expect(mins.lastUpdated).toBe("5m ago");
    expect(hours.lastUpdated).toBe("1h ago");
    expect(days.lastUpdated).toBe("3d ago");
  });

  it("propagates a rejected request", async () => {
    mockGet.mockRejectedValue(new Error("Network error"));
    await expect(publicBinService.getPublicBins()).rejects.toThrow(
      "Network error",
    );
  });
});
