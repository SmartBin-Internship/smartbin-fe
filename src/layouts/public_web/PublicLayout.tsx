import type { ReactNode } from "react";
import { useTheme } from "../../context/public_web/themeContext";
import Navbar from "./navbar";
import Footer from "./footer";

interface PublicLayoutProps {
  children: ReactNode;
  className?: string;
  mainClassName?: string;
}

export function PublicLayout({
  children,
  className,
  mainClassName = "mx-auto flex-1 w-full max-w-7xl px-6 py-12",
}: PublicLayoutProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div className={className ?? `min-h-screen flex flex-col ${isDark ? "bg-slate-950 text-slate-100" : "bg-slate-100 text-slate-900"}`}>
      <Navbar />
      <main className={`${mainClassName} ${isDark ? "text-slate-100" : "text-slate-900"}`}>{children}</main>
      <Footer />
    </div>
  );
}

export default PublicLayout;
