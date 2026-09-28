import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Banner from "./banner";
import { publicApi } from "../../../lib/publicApi";

// Mock the HTTP layer, not the service, so these cases run through the
// service's payload validation exactly as the live page does.
vi.mock("../../../lib/publicApi", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../../../lib/publicApi")>();
  return { ...actual, publicApi: { get: vi.fn() } };
});

const mockGet = vi.mocked(publicApi.get);

function respond(data: unknown) {
  mockGet.mockResolvedValue({
    data: { success: true, statusCode: 200, message: "Success", data },
  } as never);
}

function renderBanner() {
  return render(
    <MemoryRouter>
      <Banner />
    </MemoryRouter>,
  );
}

describe("Banner hero stats", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // jsdom has no matchMedia; the carousel reads prefers-reduced-motion.
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockReturnValue({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }),
    );
  });

  afterEach(() => vi.unstubAllGlobals());

  it("renders the live bin count and collected waste", async () => {
    respond({ registeredBins: 120, wasteCollectedKg: 8200 });

    renderBanner();

    expect(await screen.findByText("120")).toBeTruthy();
    expect(screen.getByText("8.2 t")).toBeTruthy();
    expect(screen.getByText("24/7")).toBeTruthy();
  });

  // Regression: a backend still on the old percentage contract used to crash
  // the whole Home page on `registeredBins.toLocaleString()`.
  it("shows placeholders instead of crashing on the old response shape", async () => {
    respond({
      gatewayOnlineRatePct: 91.7,
      alertResolutionRatePct: 95,
      overflowsTrendPct: 42.5,
    });

    renderBanner();

    await vi.waitFor(() => expect(mockGet).toHaveBeenCalled());
    expect(await screen.findAllByText("—")).toHaveLength(2);
    expect(screen.getByText("24/7")).toBeTruthy();
  });

  it("blanks only the tile whose field is missing", async () => {
    respond({ registeredBins: 42 });

    renderBanner();

    expect(await screen.findByText("42")).toBeTruthy();
    expect(screen.getAllByText("—")).toHaveLength(1);
  });

  it("shows placeholders when the request fails", async () => {
    mockGet.mockRejectedValue(new Error("Network error"));

    renderBanner();

    await vi.waitFor(() => expect(mockGet).toHaveBeenCalled());
    expect(screen.getAllByText("—")).toHaveLength(2);
    expect(screen.getByText("24/7")).toBeTruthy();
  });
});
