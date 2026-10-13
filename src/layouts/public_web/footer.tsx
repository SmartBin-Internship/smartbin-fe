import { Globe, Mail, Phone, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import saatLogo from "../../assets/images/saat-logo.jpg";
import { useTheme } from "../../contexts/themeContext";
function FacebookIcon({
  className = "",
  size = 18,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      className={className}
    >
      <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.91V12h2.53V9.8c0-2.5 1.49-3.88 3.76-3.88 1.09 0 2.23.2 2.23.2v2.46h-1.25c-1.23 0-1.61.77-1.61 1.56V12h2.74l-.44 2.89h-2.3v6.99A10 10 0 0 0 22 12z" />
    </svg>
  );
}

function TwitterIcon({
  className = "",
  size = 18,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      className={className}
    >
      <path d="M22.46 6c-.77.35-1.6.58-2.46.69.86-.52 1.51-1.36 1.81-2.42-.82.5-1.7.86-2.62 1.06-.73-.77-1.78-1.26-2.9-1.26-2.23 0-4.04 1.83-4.04 4.07 0 .32.04.62.11.9-.33-.02-.65-.1-.95-.24v.05c0 1.96-.72 3.63-1.86 4.85-.52-.02-1.02-.14-1.48-.34.42 1.3.86 2.61 1.3 3.9.15-.15.3-.28.45-.41-.66.13-1.33.18-2.03.18-.12 0-.24-.01-.36-.02.52 1.6 2.03 2.77 3.75 2.81-1.87 1.48-4.13 2.33-6.55 2.33-.42 0-.83-.02-1.23-.06 2.23 1.44 4.8 2.25 7.55 2.25 9.04 0 14-7.49 14-13.96 0-.21-.01-.42-.02-.62.91-.66 1.7-1.46 2.34-2.37z" />
    </svg>
  );
}

export default function Footer() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <footer
      className={`${isDark ? "bg-slate-950 border-t border-slate-800" : "bg-white border-t border-gray-200"} mt-20`}
    >
      <div className="container-custom py-16">
        {/* Top Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 group mb-4">
              <div className="relative h-11 w-11 overflow-hidden rounded-full ring-1 ring-gray-200 shadow-sm">
                <img
                  src={saatLogo}
                  alt="SmartBin Logo"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute -inset-1 rounded-full bg-primary-500/20 opacity-0 blur group-hover:opacity-100 transition-opacity duration-300" />
              </div>
              <h2
                className={`text-2xl font-bold text-gradient ${isDark ? "text-slate-100" : "text-slate-900"}`}
              >
                SmartBin
              </h2>
            </div>

            <p
              className={`text-sm leading-6 ${isDark ? "text-slate-400" : "text-gray-600"}`}
            >
              {t("public.footer.tagline")}
            </p>

            <div className="flex gap-3 mt-6">
              <a
                href="https://saat.center"
                className={`w-10 h-10 rounded-full shadow-sm flex items-center justify-center transition-all duration-200 hover:scale-110 ${isDark ? "bg-slate-800 text-slate-300 hover:bg-primary-600 hover:text-white" : "bg-gray-100 text-gray-600 hover:bg-primary-600 hover:text-white"}`}
                aria-label={t("public.footer.website")}
              >
                <Globe size={18} />
              </a>

              <a
                href="https://www.facebook.com/saatsdg"
                className={`w-10 h-10 rounded-full shadow-sm flex items-center justify-center transition-all duration-200 hover:scale-110 ${isDark ? "bg-slate-800 text-slate-300 hover:bg-primary-600 hover:text-white" : "bg-gray-100 text-gray-600 hover:bg-primary-600 hover:text-white"}`}
                aria-label="Facebook"
              >
                <FacebookIcon size={18} />
              </a>

              <a
                href="https://twitter.com"
                className={`w-10 h-10 rounded-full shadow-sm flex items-center justify-center transition-all duration-200 hover:scale-110 ${isDark ? "bg-slate-800 text-slate-300 hover:bg-primary-600 hover:text-white" : "bg-gray-100 text-gray-600 hover:bg-primary-600 hover:text-white"}`}
                aria-label="Twitter"
              >
                <TwitterIcon size={18} />
              </a>
            </div>
          </div>
          {/* Solutions */}
          <div>
            <h3
              className={`font-semibold mb-4 text-sm uppercase tracking-wider ${isDark ? "text-slate-100" : "text-gray-900"}`}
            >
              {t("public.footer.solutions")}
            </h3>

            <ul className="space-y-3">
              <li>
                <Link
                  to="/"
                  className={`text-sm transition-colors ${isDark ? "text-slate-400 hover:text-primary-400" : "text-gray-600 hover:text-primary-600"}`}
                >
                  {t("public.nav.home")}
                </Link>
              </li>

              <li>
                <Link
                  to="/products"
                  className={`text-sm transition-colors ${isDark ? "text-slate-400 hover:text-primary-400" : "text-gray-600 hover:text-primary-600"}`}
                >
                  {t("public.nav.products")}
                </Link>
              </li>

              <li>
                <Link
                  to="/live-map"
                  className={`text-sm transition-colors ${isDark ? "text-slate-400 hover:text-primary-400" : "text-gray-600 hover:text-primary-600"}`}
                >
                  {t("public.nav.liveMap")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3
              className={`font-semibold mb-4 text-sm uppercase tracking-wider ${isDark ? "text-slate-100" : "text-gray-900"}`}
            >
              {t("public.footer.company")}
            </h3>

            <ul className="space-y-3">
              <li>
                <Link
                  to="/about"
                  className={`text-sm transition-colors ${isDark ? "text-slate-400 hover:text-primary-400" : "text-gray-600 hover:text-primary-600"}`}
                >
                  {t("public.nav.about")}
                </Link>
              </li>

              <li>
                <Link
                  to="/contact"
                  className={`text-sm transition-colors ${isDark ? "text-slate-400 hover:text-primary-400" : "text-gray-600 hover:text-primary-600"}`}
                >
                  {t("public.nav.contact")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3
              className={`font-semibold mb-4 text-sm uppercase tracking-wider ${isDark ? "text-slate-100" : "text-gray-900"}`}
            >
              {t("public.footer.stayUpdated")}
            </h3>

            <div className="space-y-4">
              <div className="space-y-2">
                <div
                  className={`flex items-center gap-2 text-sm ${isDark ? "text-slate-400" : "text-gray-600"}`}
                >
                  <Mail size={14} className="text-primary-500" />
                  <span>info@smartbin.com.kh</span>
                </div>
                <div
                  className={`flex items-center gap-2 text-sm ${isDark ? "text-slate-400" : "text-gray-600"}`}
                >
                  <Phone size={14} className="text-primary-500" />
                  <span>+855 12 345 678</span>
                </div>
                <div
                  className={`flex items-center gap-2 text-sm ${isDark ? "text-slate-400" : "text-gray-600"}`}
                >
                  <MapPin size={14} className="text-primary-500" />
                  <span>{t("public.footer.location")}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div
          className={`mt-12 pt-6 border-t flex flex-col md:flex-row justify-between items-center text-sm ${isDark ? "border-slate-800 text-slate-500" : "border-gray-200 text-gray-500"}`}
        >
          <p className="flex items-center gap-1">
            {t("public.footer.rights", { year: new Date().getFullYear() })}
          </p>

          <div className="flex items-center gap-2 mt-3 md:mt-0">
            <span className="w-2 h-2 rounded-full bg-success-500 animate-pulse-slow" />
            <span>{t("public.footer.operational")}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
