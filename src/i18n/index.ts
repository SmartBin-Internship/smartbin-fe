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

export default i18n;
