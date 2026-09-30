import { useCallback } from "react";
import { cmsService } from "../services/cms.service";
import type { CmsContent, CmsPublishPage } from "../types/cms";
import { useAsync } from "./useAsync";
import { usePublicLang } from "./usePublicLang";

export interface SectionContent {
  heading: string;
  body: string;
  imageUrl: string | null;
  buttonLabel: string | null;
  buttonUrl: string | null;
  /**
   * The section's raw editor fields (see `CmsContent.fields`), empty when the
   * API is unreachable or the section predates the schema-driven editor.
   * Sections that render more than a heading and a paragraph read these
   * through `field()`/`getFields()` rather than the derived summary above.
   */
  fields: Record<string, string>;
}

export interface SectionFallback {
  heading: string;
  body: string;
  imageUrl?: string | null;
  buttonLabel?: string | null;
  buttonUrl?: string | null;
}

/**
 * Loads the published CMS content sections for a public page, in the
 * visitor's selected language (re-fetched when it changes), and exposes a
 * `getSection(key, fallback)` helper. When the API is unreachable or a section
 * is missing, the caller's hardcoded fallback copy is returned unchanged, so
 * pages render identically with or without the backend.
 */
export function usePageContent(page: CmsPublishPage) {
  const lang = usePublicLang();
  const { data, loading, error } = useAsync<CmsContent[]>(
    (signal) => cmsService.getPageContent(page, signal, lang),
    [page, lang],
  );

  const getSection = useCallback(
    (key: string, fallback: SectionFallback): SectionContent => {
      const match = data?.find((section) => section.section === key);
      return {
        heading: match?.heading || fallback.heading,
        body: match?.body || fallback.body,
        imageUrl: match?.imageUrl ?? match?.image ?? fallback.imageUrl ?? null,
        buttonLabel: match?.buttonLabel ?? fallback.buttonLabel ?? null,
        buttonUrl: match?.buttonUrl ?? fallback.buttonUrl ?? null,
        fields: match?.fields ?? {},
      };
    },
    [data],
  );

  /** A section's editor fields on their own, for callers with no summary fallback. */
  const getFields = useCallback(
    (key: string): Record<string, string> =>
      data?.find((section) => section.section === key)?.fields ?? {},
    [data],
  );

  return { getSection, getFields, loading, error, sections: data ?? [] };
}

export default usePageContent;
