import { useTranslation } from "react-i18next";
import type { PublicLang } from "../services/cms.service";

const PUBLIC_LANGS: readonly PublicLang[] = ["en", "km", "zh"];

/** Maps an i18next language (e.g. `km`, `zh-CN`) to one `/public/*` serves. */
export function toPublicLang(language: string | undefined): PublicLang {
  const base = (language ?? "").toLowerCase().split("-")[0];
  return PUBLIC_LANGS.includes(base as PublicLang)
    ? (base as PublicLang)
    : "en";
}

/**
 * The language the visitor picked in the navbar's switcher, as a `?lang=`
 * value for the CMS routes. Components add it to their `useAsync` deps so a
 * switch re-fetches the CMS copy in the new language.
 */
export function usePublicLang(): PublicLang {
  const { i18n } = useTranslation();
  return toPublicLang(i18n.resolvedLanguage ?? i18n.language);
}
