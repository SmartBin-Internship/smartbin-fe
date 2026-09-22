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
    respond({
      gatewayOnlineRatePct: 91.7,
      alertResolutionRatePct: 95,
      overflowsTrendPct: 42.5,
    });

    const stats = await publicStatsService.getPublicStats();

    expect(mockGet).toHaveBeenCalledWith("/public/stats", {
      signal: undefined,
    });
    expect(stats).toEqual({
      gatewayOnlineRatePct: 91.7,
      alertResolutionRatePct: 95,
      overflowsTrendPct: 42.5,
    });
  });

  it("forwards the abort signal", async () => {
    respond({
      gatewayOnlineRatePct: 0,
      alertResolutionRatePct: 0,
      overflowsTrendPct: 0,
    });
    const signal = new AbortController().signal;

    await publicStatsService.getPublicStats(signal);

    expect(mockGet).toHaveBeenCalledWith("/public/stats", { signal });
  });

  // The hero renders a placeholder rather than 0% when this rejects, so the
  // error has to reach `useAsync` instead of being swallowed into a zero.
  it("propagates a rejected request", async () => {
    mockGet.mockRejectedValue(new Error("Network error"));
    await expect(publicStatsService.getPublicStats()).rejects.toThrow(
      "Network error",
    );
  });
});
