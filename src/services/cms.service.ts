import { publicApi, unwrap, type ApiEnvelope } from "../lib/publicApi";
import {
  toUiProduct,
  type CmsContent,
  type CmsFaq,
  type CmsProduct,
  type CmsPublishPage,
  type FaqType,
  type Product,
  type ProductCapacity,
} from "../types/cms";

export interface ProductQuery {
  capacity?: Exclude<ProductCapacity, "All">;
  search?: string;
  sort?: "newest" | "oldest";
}

const FAQ_TYPES: readonly FaqType[] = [
  "general",
  "products",
  "installation",
  "monitoring",
  "collection",
  "support",
];

/**
 * Validates the `/public/faqs` payload at runtime. The FAQ page lowercases
 * `question`/`answer` for search during render, so a record with a missing or
 * non-string field would crash the whole route — drop those records instead.
 * An unknown `type` falls back to `general` so the item still appears.
 */
export function toCmsFaqs(payload: unknown): CmsFaq[] {
  if (!Array.isArray(payload)) {
    throw new Error("Unexpected FAQ response");
  }

  return payload.flatMap((item): CmsFaq[] => {
    if (typeof item !== "object" || item === null) return [];
    const record = item as Partial<Record<keyof CmsFaq, unknown>>;
    if (
      typeof record.id !== "string" ||
      typeof record.question !== "string" ||
      typeof record.answer !== "string"
    ) {
      return [];
    }

    return [
      {
        ...(record as CmsFaq),
        order: typeof record.order === "number" ? record.order : 0,
        type: FAQ_TYPES.includes(record.type as FaqType)
          ? (record.type as FaqType)
          : "general",
      },
    ];
  });
}

export const cmsService = {
  getProducts: async (
    params?: ProductQuery,
    signal?: AbortSignal,
  ): Promise<Product[]> => {
    const res = await publicApi.get<ApiEnvelope<CmsProduct[]>>(
      "/public/products",
      { params, signal },
    );
    return unwrap(res).map(toUiProduct);
  },

  getProduct: async (id: string, signal?: AbortSignal): Promise<Product> => {
    const res = await publicApi.get<ApiEnvelope<CmsProduct>>(
      `/public/products/${id}`,
      { signal },
    );
    return toUiProduct(unwrap(res));
  },

  getFaqs: async (
    params?: { type?: FaqType },
    signal?: AbortSignal,
  ): Promise<CmsFaq[]> => {
    const res = await publicApi.get<ApiEnvelope<unknown>>("/public/faqs", {
      params,
      signal,
    });
    return toCmsFaqs(unwrap(res));
  },

  getPageContent: async (
    page: CmsPublishPage,
    signal?: AbortSignal,
  ): Promise<CmsContent[]> => {
    const res = await publicApi.get<ApiEnvelope<CmsContent[]>>(
      "/public/content",
      { params: { page }, signal },
    );
    return unwrap(res);
  },
};

export default cmsService;
