import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useTheme } from "../../../contexts/themeContext";

export function NotFound() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div className="mx-auto flex-1 w-full max-w-7xl px-6 py-24 text-center">
      <h1
        className={`text-5xl font-bold mb-4 ${isDark ? "text-slate-100" : "text-slate-900"}`}
      >
        404
      </h1>
      <p
        className={`text-lg mb-6 ${isDark ? "text-slate-400" : "text-slate-600"}`}
      >
        {t("public.notFound.body")}
      </p>
      <Link
        to="/"
        className="inline-flex items-center justify-center rounded-full bg-primary-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-700"
      >
        {t("public.notFound.goHome")}
      </Link>
    </div>
  );
}
