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

/** Languages `/public/*` can serve CMS copy in (English is the fallback). */
export type PublicLang = "en" | "km" | "zh";

export interface ProductQuery {
  capacity?: Exclude<ProductCapacity, "All">;
  search?: string;
  sort?: "newest" | "oldest";
  lang?: PublicLang;
}

/**
 * Query params with `lang` dropped when it is English (or unset). English is
 * what the backend returns without it, so English requests stay byte-for-byte
 * what they were — and keep working against a backend that predates `?lang=`
 * (its strict validation would 400 an unknown param).
 */
function withLang<T extends { lang?: PublicLang }>(params: T): Omit<T, "lang"> {
  const { lang, ...rest } = params;
  return lang && lang !== "en" ? { ...rest, lang } : rest;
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
      { params: params && withLang(params), signal },
    );
    return unwrap(res).map(toUiProduct);
  },

  getProduct: async (
    id: string,
    signal?: AbortSignal,
    lang?: PublicLang,
  ): Promise<Product> => {
    const params = withLang({ lang });
    const res = await publicApi.get<ApiEnvelope<CmsProduct>>(
      `/public/products/${id}`,
      Object.keys(params).length > 0 ? { params, signal } : { signal },
    );
    return toUiProduct(unwrap(res));
  },

  getFaqs: async (
    params?: { type?: FaqType; lang?: PublicLang },
    signal?: AbortSignal,
  ): Promise<CmsFaq[]> => {
    const res = await publicApi.get<ApiEnvelope<unknown>>("/public/faqs", {
      params: params && withLang(params),
      signal,
    });
    return toCmsFaqs(unwrap(res));
  },

  getPageContent: async (
    page: CmsPublishPage,
    signal?: AbortSignal,
    lang?: PublicLang,
  ): Promise<CmsContent[]> => {
    const res = await publicApi.get<ApiEnvelope<CmsContent[]>>(
      "/public/content",
      { params: withLang({ page, lang }), signal },
    );
    return unwrap(res);
  },
};

export default cmsService;
