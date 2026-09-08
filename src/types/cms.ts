/**
 * Shapes returned by the public CMS endpoints (smartbin-be `/public/*`) plus the
 * UI-facing `Product` type the public_web product components render.
 */

export type CmsStatus = "draft" | "published" | "unpublished";

export type ProductCategory =
  "Smart Bins" | "Waste Analytics" | "Collections" | "Sensors";

export const productCategories = [
  "All",
  "Smart Bins",
  "Waste Analytics",
  "Collections",
  "Sensors",
] as const;

export interface CmsProductSpecification {
  id: string;
  label: string;
  value: string;
}

export interface CmsProduct {
  id: string;
  name: string;
  category: ProductCategory;
  tagline: string;
  description: string;
  price: string | null;
  badge: string | null;
  releaseDate: string | null;
  images: string[];
  features: string[];
  benefits: string[];
  specifications: CmsProductSpecification[];
  applications: string[];
  status: CmsStatus;
  createdAt: string;
  updatedAt: string;
}

/** UI-facing product used across `components/public_web/products/*`. */
export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  tagline: string;
  description: string;
  price: string;
  badge: string;
  releaseDate: string;
  images: string[];
  benefits: string[];
  features: string[];
  specifications: Record<string, string>;
  applications: string[];
}

export type FaqCategory =
  "General" | "SmartBin Usage" | "Collection" | "Billing" | "Troubleshooting";

export interface CmsFaq {
  id: string;
  order: number;
  question: string;
  answer: string;
  category: FaqCategory;
  status: CmsStatus;
  createdAt: string;
  updatedAt: string;
}

export type CmsContentType = "page" | "news" | "announcement";
export type CmsPublishPage =
  "home" | "about" | "products" | "contact" | "livemap";

export interface CmsContent {
  id: string;
  type: CmsContentType;
  title: string;
  page: CmsPublishPage;
  section: string;
  heading: string;
  body: string;
  status: CmsStatus;
  image?: string | null;
  imageUrl?: string | null;
  buttonLabel?: string | null;
  buttonUrl?: string | null;
  publishDate?: string | null;
  createdAt: string;
  updatedAt: string;
}

function formatReleaseDate(value: string | null): string {
  if (!value) return "";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? ""
    : parsed.toISOString().slice(0, 10);
}

export function toUiProduct(product: CmsProduct): Product {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    tagline: product.tagline,
    description: product.description,
    price: product.price ?? "",
    badge: product.badge ?? "",
    releaseDate: formatReleaseDate(product.releaseDate),
    images: product.images ?? [],
    benefits: product.benefits ?? [],
    features: product.features ?? [],
    specifications: Object.fromEntries(
      (product.specifications ?? []).map((spec) => [spec.label, spec.value]),
    ),
    applications: product.applications ?? [],
  };
}
