import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { About } from "./page";
import { cmsService } from "../../../services/cms.service";
import type { CmsContent } from "../../../types/cms";

vi.mock("../../../services/cms.service", () => ({
  cmsService: { getPageContent: vi.fn() },
}));

const getPageContent = vi.mocked(cmsService.getPageContent);

/** A published `about` section as `GET /public/content?page=about` returns it. */
function section(
  key: string,
  fields: Record<string, string>,
  overrides: Partial<CmsContent> = {},
): CmsContent {
  return {
    id: `id-${key}`,
    type: "page",
    title: `About — ${key}`,
    page: "about",
    section: key,
    heading: "",
    body: "",
    status: "published",
    fields,
    createdAt: "2026-09-01T00:00:00.000Z",
    updatedAt: "2026-09-01T00:00:00.000Z",
    ...overrides,
  };
}

function renderPage() {
  return render(
    <MemoryRouter>
      <About />
    </MemoryRouter>,
  );
}

describe("About page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the copy and images the admin About editor saved", async () => {
    getPageContent.mockResolvedValue([
      section("hero", {
        eyebrow: "Who we are",
        title: "Cleaner streets for Phnom Penh",
        body: "We build connected bins.",
        image: "https://cdn.example.com/about-hero.jpg",
      }),
      section("whatIs", {
        title: "Bins that report back",
        image: "https://cdn.example.com/product.jpg",
        steps: JSON.stringify([
          { icon: "Radio", title: "Measure", description: "Read the fill." },
        ]),
      }),
      section("why", {
        title: "Why cities choose us",
        vision: "Zero overflowing bins.",
        mission: "Collect only what needs collecting.",
        cards: JSON.stringify([
          { icon: "Leaf", title: "Less litter", description: "Tidy parks." },
        ]),
      }),
      section("cta", { title: "Book a demo", body: "Talk to us today." }),
    ]);

    renderPage();

    expect(
      await screen.findByText("Cleaner streets for Phnom Penh"),
    ).toBeInTheDocument();
    expect(screen.getByText("Who we are")).toBeInTheDocument();
    expect(
      screen.getByAltText("Smart city and Smart Bin technology"),
    ).toHaveAttribute("src", "https://cdn.example.com/about-hero.jpg");

    expect(screen.getByText("Bins that report back")).toBeInTheDocument();
    expect(screen.getByText("Measure")).toBeInTheDocument();
    // CMS steps and cards replace the built-in ones rather than adding to them.
    expect(screen.queryByText("Sense")).not.toBeInTheDocument();
    expect(
      screen.getByAltText("SmartBin unit with fill-level sensor"),
    ).toHaveAttribute("src", "https://cdn.example.com/product.jpg");

    expect(screen.getByText("Why cities choose us")).toBeInTheDocument();
    expect(screen.getByText("Zero overflowing bins.")).toBeInTheDocument();
    expect(
      screen.getByText("Collect only what needs collecting."),
    ).toBeInTheDocument();
    expect(screen.getByText("Less litter")).toBeInTheDocument();
    expect(screen.queryByText("Real-time monitoring")).not.toBeInTheDocument();

    expect(screen.getByText("Book a demo")).toBeInTheDocument();
    expect(screen.getByText("Talk to us today.")).toBeInTheDocument();
  });

  it("falls back to a section's derived heading/body when it has no fields", async () => {
    getPageContent.mockResolvedValue([
      section(
        "hero",
        {},
        { heading: "Legacy headline", body: "Legacy intro copy." },
      ),
    ]);

    renderPage();

    expect(await screen.findByText("Legacy headline")).toBeInTheDocument();
    expect(screen.getByText("Legacy intro copy.")).toBeInTheDocument();
  });

  it("renders the built-in copy when the CMS is unreachable", async () => {
    getPageContent.mockRejectedValue(new Error("Network Error"));

    renderPage();

    expect(
      await screen.findByText(
        "Building smarter and cleaner cities with connected waste intelligence",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Waste operations you can actually see"),
    ).toBeInTheDocument();
    expect(screen.getByText("Sense")).toBeInTheDocument();
    expect(screen.getByText("Real-time monitoring")).toBeInTheDocument();
    expect(screen.getByText("See SmartBin in action")).toBeInTheDocument();
  });
});
