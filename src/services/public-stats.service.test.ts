import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { publicStatsService } from "./public-stats.service";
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

describe("publicStatsService.getPublicStats", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.resetAllMocks());

  it("unwraps the envelope and sends no query parameters", async () => {
    respond({ registeredBins: 120, wasteCollectedKg: 8200 });

    const stats = await publicStatsService.getPublicStats();

    expect(mockGet).toHaveBeenCalledWith("/public/stats", {
      signal: undefined,
    });
    expect(stats).toEqual({ registeredBins: 120, wasteCollectedKg: 8200 });
  });

  it("forwards the abort signal", async () => {
    respond({ registeredBins: 0, wasteCollectedKg: 0 });
    const signal = new AbortController().signal;

    await publicStatsService.getPublicStats(signal);

    expect(mockGet).toHaveBeenCalledWith("/public/stats", { signal });
  });

  // Regression: a backend still on the old percentage contract must not reach
  // the hero as `undefined` numbers, which crashed the Home page.
  it("returns nulls for the old percentage response shape", async () => {
    respond({
      gatewayOnlineRatePct: 91.7,
      alertResolutionRatePct: 95,
      overflowsTrendPct: 42.5,
    });

    await expect(publicStatsService.getPublicStats()).resolves.toEqual({
      registeredBins: null,
      wasteCollectedKg: null,
    });
  });

  it.each([
    ["a numeric string", "120"],
    ["NaN", Number.NaN],
    ["Infinity", Number.POSITIVE_INFINITY],
    ["a negative number", -5],
    ["null", null],
  ])("rejects %s as a count", async (_label, value) => {
    respond({ registeredBins: value, wasteCollectedKg: value });

    await expect(publicStatsService.getPublicStats()).resolves.toEqual({
      registeredBins: null,
      wasteCollectedKg: null,
    });
  });

  it("keeps a valid field when the other is missing", async () => {
    respond({ registeredBins: 42 });

    await expect(publicStatsService.getPublicStats()).resolves.toEqual({
      registeredBins: 42,
      wasteCollectedKg: null,
    });
  });

  it("returns nulls for a null payload", async () => {
    respond(null);

    await expect(publicStatsService.getPublicStats()).resolves.toEqual({
      registeredBins: null,
      wasteCollectedKg: null,
    });
  });

  // The hero renders a placeholder rather than 0 when this rejects, so the
  // error has to reach `useAsync` instead of being swallowed into a zero.
  it("propagates a rejected request", async () => {
    mockGet.mockRejectedValue(new Error("Network error"));
    await expect(publicStatsService.getPublicStats()).rejects.toThrow(
      "Network error",
    );
  });
});
