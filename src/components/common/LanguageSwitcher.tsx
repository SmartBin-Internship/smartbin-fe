import React, { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDown, Globe } from "lucide-react";

const languages = [
  { code: "en", label: "English", short: "EN" },
  { code: "km", label: "ខ្មែរ", short: "KH" },
  { code: "zh", label: "中文", short: "中文" },
] as const;

export const LanguageSwitcher: React.FC = () => {
  const { i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const current =
    languages.find((l) => l.code === i18n.language) || languages[0];

  // Set document language on mount and language change
  const setDocumentLanguage = (langCode: string) => {
    document.documentElement.lang = langCode;
    // Also set dir attribute for RTL support if needed
    // document.documentElement.dir = langCode === 'ar' ? 'rtl' : 'ltr';
  };

  // Initialize and listen for language changes
  useEffect(() => {
    // Set initial document language
    const savedLang = localStorage.getItem("smartbin_lang");
    const currentLang = i18n.language || savedLang || "en";
    setDocumentLanguage(currentLang);

    // Listen for language changes from i18n
    const handleLanguageChanged = (langCode: string) => {
      setDocumentLanguage(langCode);
    };

    i18n.on("languageChanged", handleLanguageChanged);

    return () => {
      i18n.off("languageChanged", handleLanguageChanged);
    };
  }, [i18n]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const changeLang = (code: string) => {
    i18n.changeLanguage(code);
    localStorage.setItem("smartbin_lang", code);
    setDocumentLanguage(code);
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-transparent px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        <Globe className="h-3.5 w-3.5 text-slate-400" />
        <span>{current.short}</span>
        <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-1 min-w-[140px] overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-700 dark:bg-[#1E293B]">
          {languages.map((lang) => (
            <button
              key={lang.code}
              type="button"
              onClick={() => changeLang(lang.code)}
              className={`flex w-full cursor-pointer items-center gap-2 border-none px-3 py-2 text-left text-xs hover:bg-slate-100 dark:hover:bg-slate-700 ${
                i18n.language === lang.code
                  ? "bg-slate-50 font-semibold text-emerald-700 dark:bg-slate-800 dark:text-emerald-400"
                  : "bg-transparent text-slate-700 dark:text-slate-200"
              }`}
            >
              <Globe className="h-4 w-4 text-slate-400" />
              <span>{lang.label}</span>
              {i18n.language === lang.code && (
                <span className="ml-auto text-emerald-600">✓</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
