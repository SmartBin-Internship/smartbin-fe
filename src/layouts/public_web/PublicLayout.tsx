import { Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useTheme } from "../../contexts/themeContext";
import Navbar from "./navbar";
import Footer from "./footer";

// ScrollToTop moved HERE - only affects public web routes
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [pathname]);
  return null;
}

export function PublicLayout() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div
      className={`min-h-screen flex flex-col ${isDark ? "bg-slate-950 text-slate-100" : "bg-slate-100 text-slate-900"}`}
    >
      <ScrollToTop />
      <Navbar />
      <main className="mx-auto flex-1 w-full max-w-7xl px-6 py-12">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default PublicLayout;
