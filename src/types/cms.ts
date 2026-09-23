/**
 * Shapes returned by the public CMS endpoints (smartbin-be `/public/*`) plus the
 * UI-facing `Product` type the public_web product components render.
 */

export type CmsStatus = "draft" | "published" | "unpublished";

export type ProductCapacity = "5L" | "10L" | "20L" | "50L";

export const productCapacities = ["All", "5L", "10L", "20L", "50L"] as const;

export interface CmsProductSpecification {
  id: string;
  label: string;
  value: string;
}

export interface CmsProduct {
  id: string;
  name: string;
  capacity: ProductCapacity;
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
  capacity: ProductCapacity;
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

/** Mirrors `CmsFaqType` in smartbin-be. */
export type FaqType =
  | "general"
  | "products"
  | "installation"
  | "monitoring"
  | "collection"
  | "support";

export interface CmsFaq {
  id: string;
  order: number;
  question: string;
  answer: string;
  type: FaqType;
  status: CmsStatus;
  createdAt: string;
  updatedAt: string;
}

export type CmsContentType = "page";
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
  /**
   * The per-section field map the admin's page editor writes, keyed exactly as
   * that section's schema names them — e.g. the Home hero's
   * `{ eyebrow, title, subtitle, slides }`. `heading`/`body`/`image` above are
   * only the summary derived from these, so a section that renders more than a
   * headline and a paragraph reads this instead. Media references are already
   * resolved to public URLs by `GET /public/content`.
   */
  fields?: Record<string, string> | null;
  createdAt: string;
  updatedAt: string;
}

/** Separator the admin editor joins a `gallery` field's images with. */
const GALLERY_SEPARATOR = "|";

/** Split a `gallery` field value (e.g. the hero's `slides`) into image URLs. */
export function parseGallery(value: string | undefined | null): string[] {
  return (value ?? "")
    .split(GALLERY_SEPARATOR)
    .map((entry) => entry.trim())
    .filter(Boolean);
}

/**
 * One icon + title + description card, as the admin's `cards` field stores it
 * (e.g. the Contact page's "Why Contact Us" support cards). `icon` is the name
 * of a `lucide-react` icon — resolve it with `getCardIcon` in `lib/cardIcons`.
 */
export interface CmsCardItem {
  icon: string;
  title: string;
  description: string;
}

/**
 * Parse a `cards` field value, which the admin editor serializes as a JSON
 * array. Returns `[]` for anything unparseable so a malformed value falls back
 * to the caller's hardcoded cards rather than breaking the page.
 */
export function parseCards(value: string | undefined | null): CmsCardItem[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry): entry is Record<string, unknown> =>
        Boolean(entry && typeof entry === "object"),
      )
      .map((entry) => ({
        icon: typeof entry.icon === "string" ? entry.icon : "",
        title: typeof entry.title === "string" ? entry.title : "",
        description:
          typeof entry.description === "string" ? entry.description : "",
      }))
      .filter((card) => card.title || card.description);
  } catch {
    return [];
  }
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
    capacity: product.capacity,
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
