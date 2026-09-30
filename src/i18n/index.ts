import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import km from "./locales/km.json";
import zh from "./locales/zh.json";

const saved = localStorage.getItem("smartbin_lang") || "en";

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    km: { translation: km },
    zh: { translation: zh },
  },
  lng: saved,
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

/** `<html lang>` value; `zh` → `zh-CN` so browsers render Simplified glyph forms. */
const htmlLang = (lng: string) => (lng.startsWith("zh") ? "zh-CN" : lng);

// Keep <html lang> in sync on every page so the :lang() font rules in index.css apply.
document.documentElement.lang = htmlLang(i18n.language || saved);
i18n.on("languageChanged", (lng) => {
  document.documentElement.lang = htmlLang(lng);
});

export default i18n;
