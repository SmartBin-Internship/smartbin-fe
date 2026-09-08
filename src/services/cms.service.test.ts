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
  category: "Smart Bins",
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
        category: "Smart Bins",
        sort: "newest",
      });

      expect(mockGet).toHaveBeenCalledWith("/public/products", {
        params: { category: "Smart Bins", sort: "newest" },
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
          category: "General",
          status: "published",
          createdAt: "",
          updatedAt: "",
        },
      ];
      respond(faqs);

      const result = await cmsService.getFaqs({ category: "General" });

      expect(mockGet).toHaveBeenCalledWith("/public/faqs", {
        params: { category: "General" },
        signal: undefined,
      });
      expect(result).toEqual(faqs);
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
