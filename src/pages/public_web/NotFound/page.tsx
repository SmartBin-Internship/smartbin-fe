import { Link } from "react-router-dom";
import { useTheme } from "../../../context/public_web/themeContext";
import { PublicLayout } from "../../../layouts/public_web/PublicLayout";

export function NotFound() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <PublicLayout mainClassName="mx-auto flex-1 w-full max-w-7xl px-6 py-24 text-center">
      <h1 className={`text-5xl font-bold mb-4 ${isDark ? "text-slate-100" : "text-slate-900"}`}>404</h1>
      <p className={`text-lg mb-6 ${isDark ? "text-slate-400" : "text-slate-600"}`}>
        Page not found. The URL you entered does not match any public page.
      </p>
      <Link
        to="/"
        className="inline-flex items-center justify-center rounded-full bg-primary-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-700"
      >
        Go back home
      </Link>
    </PublicLayout>
  );
}
