import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { cmsService } from "./cms.service";
import { publicApi } from "../lib/publicApi";

vi.mock("../lib/publicApi", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/publicApi")>();
  return { ...actual, publicApi: { get: vi.fn() } };
});

const mockGet = vi.mocked(publicApi.get);

function respond(data: unknown, success = true) {
  mockGet.mockResolvedValue({
    data: {
      success,
      statusCode: success ? 200 : 500,
      message: success ? "Success" : "Request failed",
      data,
    },
  } as never);
}

const cmsProduct = {
  id: "p1",
  name: "SmartBin Pro",
  capacity: "50L",
  tagline: "AI-guided collection",
  description: "desc",
  price: "$4,200",
  badge: "Most Popular",
  releaseDate: "2026-05-18T00:00:00.000Z",
  images: ["a.jpg"],
  features: ["f1"],
  benefits: ["b1"],
  specifications: [{ id: "s1", label: "Power", value: "Solar" }],
  applications: ["app1"],
  status: "published",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

describe("cmsService", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.resetAllMocks());

  describe("getProducts", () => {
    it("passes query params and maps to the UI product shape", async () => {
      respond([cmsProduct]);

      const result = await cmsService.getProducts({
        capacity: "50L",
        sort: "newest",
      });

      expect(mockGet).toHaveBeenCalledWith("/public/products", {
        params: { capacity: "50L", sort: "newest" },
        signal: undefined,
      });
      expect(result[0]).toMatchObject({
        id: "p1",
        releaseDate: "2026-05-18",
        specifications: { Power: "Solar" },
      });
    });

    it("throws when the response envelope is unsuccessful", async () => {
      respond(null, false);
      await expect(cmsService.getProducts()).rejects.toThrow("Request failed");
    });
  });

  describe("getProduct", () => {
    it("requests one product by id and maps it", async () => {
      respond(cmsProduct);

      const result = await cmsService.getProduct("p1");

      expect(mockGet).toHaveBeenCalledWith("/public/products/p1", {
        signal: undefined,
      });
      expect(result.name).toBe("SmartBin Pro");
    });
  });

  describe("getFaqs", () => {
    it("returns the FAQ list unwrapped", async () => {
      const faqs = [
        {
          id: "f1",
          order: 1,
          question: "Q",
          answer: "A",
          type: "general",
          status: "published",
          createdAt: "",
          updatedAt: "",
        },
      ];
      respond(faqs);

      const result = await cmsService.getFaqs({ type: "general" });

      expect(mockGet).toHaveBeenCalledWith("/public/faqs", {
        params: { type: "general" },
        signal: undefined,
      });
      expect(result).toEqual(faqs);
    });

    it("drops malformed records and defaults unknown fields", async () => {
      const valid = {
        id: "f1",
        order: 1,
        question: "Q",
        answer: "A",
        type: "general",
        status: "published",
        createdAt: "",
        updatedAt: "",
      };
      respond([
        valid,
        { ...valid, id: "f2", question: null },
        { ...valid, id: "f3", answer: 42 },
        null,
        "not-a-faq",
        { ...valid, id: "f4", type: "billing", order: "x" },
      ]);

      const result = await cmsService.getFaqs();

      expect(result.map((faq) => faq.id)).toEqual(["f1", "f4"]);
      expect(result[1]).toMatchObject({ type: "general", order: 0 });
    });

    it("rejects a payload that is not a list", async () => {
      respond({ question: "Q" });

      await expect(cmsService.getFaqs()).rejects.toThrow(
        "Unexpected FAQ response",
      );
    });
  });

  describe("getPageContent", () => {
    it("requests content for a page", async () => {
      respond([]);

      await cmsService.getPageContent("about");

      expect(mockGet).toHaveBeenCalledWith("/public/content", {
        params: { page: "about" },
        signal: undefined,
      });
    });
  });
});
