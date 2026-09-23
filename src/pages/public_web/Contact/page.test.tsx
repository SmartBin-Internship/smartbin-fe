import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Contact } from "./page";
import { cmsService } from "../../../services/cms.service";
import type { CmsContent } from "../../../types/cms";

vi.mock("../../../services/cms.service", () => ({
  cmsService: { getPageContent: vi.fn() },
}));

const getPageContent = vi.mocked(cmsService.getPageContent);

/** A published `contact` section as `GET /public/content?page=contact` returns it. */
function section(
  key: string,
  fields: Record<string, string>,
  overrides: Partial<CmsContent> = {},
): CmsContent {
  return {
    id: `id-${key}`,
    type: "page",
    title: `Contact — ${key}`,
    page: "contact",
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
      <Contact />
    </MemoryRouter>,
  );
}

describe("Contact page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the copy the admin Contact editor saved", async () => {
    getPageContent.mockResolvedValue([
      section("hero", {
        eyebrow: "Say hello",
        title: "We'd love to hear from you",
        body: "Our team replies within one business day.",
      }),
      section("info", {
        phone: "+855 99 000 111",
        location: "Siem Reap, Cambodia",
        hours: "Mon-Sat: 9AM - 6PM",
      }),
      section("details", {
        eyebrow: "How we help",
        title: "Partner with the SmartBin team",
        body: "Pick the track that fits your project.",
        cards: JSON.stringify([
          {
            icon: "Truck",
            title: "Fleet rollout",
            description: "Plan a city-wide deployment with our engineers.",
          },
        ]),
      }),
    ]);

    renderPage();

    expect(
      await screen.findByText("We'd love to hear from you"),
    ).toBeInTheDocument();
    expect(screen.getByText("Say hello")).toBeInTheDocument();
    expect(
      screen.getByText("Our team replies within one business day."),
    ).toBeInTheDocument();

    expect(screen.getByText("+855 99 000 111")).toBeInTheDocument();
    expect(screen.getByText("Siem Reap, Cambodia")).toBeInTheDocument();
    expect(screen.getByText("Mon-Sat: 9AM - 6PM")).toBeInTheDocument();

    expect(screen.getByText("How we help")).toBeInTheDocument();
    expect(
      screen.getByText("Partner with the SmartBin team"),
    ).toBeInTheDocument();
    expect(screen.getByText("Fleet rollout")).toBeInTheDocument();
    // The CMS cards replace the built-in ones rather than adding to them.
    expect(screen.queryByText("Product Inquiries")).not.toBeInTheDocument();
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

    expect(await screen.findByText("Get in Touch")).toBeInTheDocument();
    expect(screen.getByText("+855 12 345 678")).toBeInTheDocument();
    expect(screen.getByText("Phnom Penh, Cambodia")).toBeInTheDocument();
    expect(
      screen.getByText("Let's build something great together"),
    ).toBeInTheDocument();
    expect(screen.getByText("Product Inquiries")).toBeInTheDocument();
  });
});
