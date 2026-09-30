import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FAQs } from "./page";
import { cmsService } from "../../../services/cms.service";
import type { CmsFaq, FaqType } from "../../../types/cms";

vi.mock("../../../services/cms.service", () => ({
  cmsService: { getFaqs: vi.fn() },
}));

const getFaqs = vi.mocked(cmsService.getFaqs);

function faq(
  id: string,
  type: FaqType,
  question: string,
  answer: string,
  order = 0,
): CmsFaq {
  return {
    id,
    order,
    question,
    answer,
    type,
    status: "published",
    createdAt: "2026-09-01T00:00:00.000Z",
    updatedAt: "2026-09-01T00:00:00.000Z",
  };
}

const FAQS = [
  faq("1", "general", "What is a Smart Bin?", "A connected bin.", 1),
  faq("2", "installation", "How long does setup take?", "About a day.", 2),
  faq(
    "3",
    "installation",
    "Do you mount bins on walls?",
    "Yes, on request.",
    3,
  ),
  faq("4", "support", "What are your support hours?", "Mon-Fri 8-5.", 4),
];

function renderPage(url = "/faqs") {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <FAQs />
    </MemoryRouter>,
  );
}

describe("FAQs page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists every FAQ and only offers topics that have questions", async () => {
    getFaqs.mockResolvedValue(FAQS);
    renderPage();

    expect(await screen.findByText("What is a Smart Bin?")).toBeInTheDocument();
    expect(screen.getByText("4 questions")).toBeInTheDocument();
    const topics = within(
      screen.getByRole("navigation", { name: "FAQ topics" }),
    );
    expect(topics.getByRole("button", { name: /^All/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(topics.getByRole("button", { name: /Installation/ })).toBeVisible();
    expect(
      topics.queryByRole("button", { name: /Monitoring/ }),
    ).not.toBeInTheDocument();
  });

  it("filters to the topic the visitor selects", async () => {
    getFaqs.mockResolvedValue(FAQS);
    renderPage();

    const nav = await screen.findByRole("navigation", { name: "FAQ topics" });
    fireEvent.click(within(nav).getByRole("button", { name: /Installation/ }));

    expect(screen.getByText("2 questions in Installation")).toBeInTheDocument();
    expect(screen.getByText("How long does setup take?")).toBeInTheDocument();
    expect(screen.queryByText("What is a Smart Bin?")).not.toBeInTheDocument();
  });

  it("preselects the topic from the ?type= query", async () => {
    getFaqs.mockResolvedValue(FAQS);
    renderPage("/faqs?type=support");

    expect(
      await screen.findByText("What are your support hours?"),
    ).toBeInTheDocument();
    expect(screen.getByText("1 question in Support")).toBeInTheDocument();
    expect(screen.queryByText("What is a Smart Bin?")).not.toBeInTheDocument();
  });

  it("falls back to all topics when the linked topic has no FAQs", async () => {
    getFaqs.mockResolvedValue(FAQS.filter((f) => f.type !== "support"));
    renderPage("/faqs?type=support");

    expect(await screen.findByText("What is a Smart Bin?")).toBeInTheDocument();
    expect(screen.getByText("3 questions")).toBeInTheDocument();
    const topics = within(
      screen.getByRole("navigation", { name: "FAQ topics" }),
    );
    expect(topics.getByRole("button", { name: /^All/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(
      topics.queryByRole("button", { name: /Support/ }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText("No questions match your search."),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Clear filters" }),
    ).not.toBeInTheDocument();
  });

  it("searches questions and answers, and can clear back to everything", async () => {
    getFaqs.mockResolvedValue(FAQS);
    renderPage();

    const input = await screen.findByLabelText("Search questions");
    fireEvent.change(input, { target: { value: "walls" } });

    expect(screen.getByText("Do you mount bins on walls?")).toBeInTheDocument();
    expect(screen.queryByText("What is a Smart Bin?")).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: "nothing-matches" } });
    expect(
      screen.getByText("No questions match your search."),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getAllByRole("button", { name: "Clear filters" })[0],
    );
    expect(screen.getByText("4 questions")).toBeInTheDocument();
  });

  it("opens one answer at a time", async () => {
    getFaqs.mockResolvedValue(FAQS);
    renderPage();

    const first = await screen.findByRole("button", {
      name: /What is a Smart Bin\?/,
    });
    const second = screen.getByRole("button", {
      name: /How long does setup take\?/,
    });

    fireEvent.click(first);
    expect(first).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("A connected bin.")).toBeVisible();

    fireEvent.click(second);
    expect(first).toHaveAttribute("aria-expanded", "false");
    expect(second).toHaveAttribute("aria-expanded", "true");
  });

  it("shows a retry state when the FAQs can't be loaded", async () => {
    getFaqs.mockRejectedValueOnce(new Error("Network Error"));
    getFaqs.mockResolvedValueOnce(FAQS);
    renderPage();

    fireEvent.click(await screen.findByRole("button", { name: /Try again/ }));

    expect(await screen.findByText("What is a Smart Bin?")).toBeInTheDocument();
  });
});
