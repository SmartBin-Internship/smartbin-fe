import { publicApi, unwrap, type ApiEnvelope } from "../lib/publicApi";
import {
  toUiProduct,
  type CmsContent,
  type CmsFaq,
  type CmsProduct,
  type CmsPublishPage,
  type FaqCategory,
  type Product,
  type ProductCapacity,
} from "../types/cms";

export interface ProductQuery {
  capacity?: Exclude<ProductCapacity, "All">;
  search?: string;
  sort?: "newest" | "oldest";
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
    params?: { category?: FaqCategory },
    signal?: AbortSignal,
  ): Promise<CmsFaq[]> => {
    const res = await publicApi.get<ApiEnvelope<CmsFaq[]>>("/public/faqs", {
      params,
      signal,
    });
    return unwrap(res);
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
