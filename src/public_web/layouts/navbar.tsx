import saatLogo from "../../assets/images/saat-logo.jpg";
import { Link, NavLink } from "react-router-dom";
import { Menu, Moon, Sun } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useTheme } from "../../contexts/themeContext";

const navItems = [
  { name: "Home", path: "/" },
  { name: "Products", path: "/products" },
  { name: "Live Map", path: "/live-map" },
  { name: "About", path: "/about" },
  { name: "Contact", path: "/contact" },
];

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isMobileMenuOpen &&
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMobileMenuOpen]);

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          isScrolled
            ? isDark
              ? "border-b border-slate-700/70 bg-slate-950/95 shadow-lg shadow-slate-950/30 backdrop-blur-lg"
              : "border-b border-gray-200 bg-white/95 shadow-medium backdrop-blur-lg"
            : isDark
              ? "border-b border-slate-700/70 bg-slate-950/90 shadow-md shadow-slate-950/20 backdrop-blur"
              : "border-b border-white/10 bg-white/80 shadow-md backdrop-blur"
        }`}
      >
        <div className="container-custom flex h-20 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative rounded-md">
              <img
                src={saatLogo}
                alt="SmartBin Logo"
                className="h-11 w-11 rounded-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute -inset-1 rounded-full bg-primary-500/20 opacity-0 blur group-hover:opacity-100 transition-opacity duration-300" />
            </div>
            <h1 className="text-2xl font-bold text-gradient">SmartBin</h1>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `relative font-medium transition-all duration-200 ${
                    isActive
                      ? isDark
                        ? "text-teal-400"
                        : "text-primary-600"
                      : isDark
                        ? "text-slate-300 hover:text-teal-400"
                        : "text-gray-700 hover:text-primary-600"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="relative">
                      {item.name}
                      {isActive && (
                        <span className="absolute -bottom-2 left-0 h-0.5 w-full rounded-full bg-primary-600 animate-scale-in" />
                      )}
                    </span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right Buttons */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              className={`hidden sm:flex h-10 w-10 items-center justify-center rounded-full border shadow-sm transition ${
                isDark
                  ? "border-slate-700 bg-slate-900 text-slate-100 hover:border-teal-400 hover:text-teal-300"
                  : "border-slate-200 bg-white text-slate-700 hover:border-primary-500 hover:text-primary-600"
              }`}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`flex md:hidden items-center justify-center w-10 h-10 rounded-full transition-all ${
                isDark
                  ? "bg-slate-900 text-slate-100 hover:bg-slate-800 hover:text-teal-300"
                  : "bg-gray-100 text-gray-700 hover:bg-primary-100 hover:text-primary-700"
              }`}
              aria-label="Toggle menu"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div
          aria-hidden={!isMobileMenuOpen}
          inert={!isMobileMenuOpen}
          className={`md:hidden overflow-hidden transition-all duration-300 ${
            isMobileMenuOpen
              ? "pointer-events-auto max-h-96 pb-4 opacity-100"
              : "pointer-events-none max-h-0 opacity-0"
          } ${isDark ? "bg-slate-950/95" : "bg-white/95"}`}
        >
          <nav className="flex flex-col gap-2 px-6">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `px-4 py-3 rounded-xl font-medium transition-all ${
                    isActive
                      ? isDark
                        ? "bg-slate-800 text-teal-300"
                        : "bg-primary-50 text-primary-700"
                      : isDark
                        ? "text-slate-200 hover:bg-slate-800"
                        : "text-gray-700 hover:bg-gray-100"
                  }`
                }
              >
                {item.name}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={() => {
                toggleTheme();
                setIsMobileMenuOpen(false);
              }}
              className={`flex items-center justify-between rounded-xl px-4 py-3 font-medium transition-all ${
                isDark
                  ? "text-slate-200 hover:bg-slate-800"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </nav>
        </div>
      </header>

      <div aria-hidden="true" className="h-20" />
    </>
  );
}
