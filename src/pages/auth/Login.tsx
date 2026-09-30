import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Leaf,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { authService } from "../../services/auth.service";
import { useUser } from "../../contexts/UserContext";
import { clearAuthTokens } from "../../utils/auth";
import { LanguageSwitcher } from "../../components/common/LanguageSwitcher";

import logoImg from "../../assets/saat.jpg";
import heroImg from "../../assets/smartbin.png";

export const Login: React.FC = () => {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { refreshProfile } = useUser();

  useEffect(() => {
    const savedEmail = localStorage.getItem("rememberedEmail");
    const savedRememberMe = localStorage.getItem("rememberMe") === "true";
    if (savedRememberMe && savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await authService.login({ email, password, rememberMe });
      if (rememberMe) {
        localStorage.setItem("rememberedEmail", email);
        localStorage.setItem("rememberMe", "true");
      } else {
        localStorage.removeItem("rememberedEmail");
        localStorage.removeItem("rememberMe");
      }
      await refreshProfile();
      navigate("/owner/dashboard");
    } catch (err: any) {
      clearAuthTokens();
      setError(err.message || t("login.failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-y-auto overflow-x-hidden bg-[#eef5f0] p-4 transition-colors dark:bg-[#071511] sm:p-6 lg:overflow-hidden lg:p-10">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="pointer-events-none absolute -left-24 top-[-12rem] h-[30rem] w-[30rem] rounded-full bg-emerald-200/40 blur-3xl dark:bg-emerald-950/30" />
        <div className="pointer-events-none absolute -bottom-48 -right-32 h-[34rem] w-[34rem] rounded-full bg-lime-200/30 blur-3xl dark:bg-lime-950/20" />
      </div>

      {/*
        Card wrapper
      */}
      <div className="relative flex w-full max-w-6xl flex-col overflow-hidden rounded-[2rem] bg-white shadow-[0_24px_80px_-24px_rgba(15,61,42,0.35)] ring-1 ring-emerald-950/10 transition-colors dark:bg-[#10221b] dark:ring-emerald-100/10 lg:min-h-[720px] lg:flex-row">
        {/*
          HERO
        */}
        <div className="relative h-[220px] w-full shrink-0 overflow-hidden bg-[#123d2e] sm:h-[260px] lg:h-auto lg:w-[48%]">
          <img
            src={heroImg}
            alt="Smart Bin"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-35 mix-blend-screen"
          />
          <div className="absolute inset-0 bg-[linear-gradient(145deg,rgba(6,32,23,0.9),rgba(18,61,46,0.4)_48%,rgba(3,20,16,0.96))]" />

          {/* Mobile-only condensed hero */}
          <div className="relative z-10 flex h-full flex-col justify-between p-5 text-white sm:p-6 lg:hidden">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-emerald-100">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-lime-300 text-emerald-950">
                <Leaf size={14} strokeWidth={2.5} />
              </span>
              SmartBin
            </div>

            <div>
              <p className="m-0 text-[10px] font-semibold uppercase tracking-[0.24em] text-lime-300/90">
                {t("login.badge", "Smart Waste Management")}
              </p>
              <h1 className="!text-white m-0 mt-2 max-w-sm text-2xl font-bold leading-[1.1] tracking-tight sm:text-3xl">
                {t("login.joinUs")}{" "}
                <span className="text-lime-300">{t("login.today")}</span>
              </h1>
              <p className="m-0 mt-2 line-clamp-2 max-w-sm text-xs leading-5 text-emerald-100/80 sm:text-sm">
                {t("login.tagline")}
              </p>
            </div>
          </div>

          {/* Desktop full hero */}
          <div className="relative z-10 hidden h-full flex-col justify-between p-8 text-white lg:flex lg:p-10 xl:p-12">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold tracking-wide text-emerald-100">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-lime-300 text-emerald-950">
                  <Leaf size={16} strokeWidth={2.5} />
                </span>
                SmartBin
              </div>

              <p className="m-0 mt-20 text-xs font-semibold uppercase tracking-[0.24em] text-lime-300/90">
                {t("login.badge", "Smart Waste Management")}
              </p>
              <h1 className="!text-white m-0 mt-5 max-w-md text-4xl font-bold leading-[1.08] tracking-tight xl:text-6xl">
                {t("login.joinUs")}
                <br />
                <span className="text-lime-300">{t("login.today")}</span>
              </h1>
              <p className="m-0 mt-6 max-w-sm text-base leading-7 text-emerald-100/85 xl:text-lg">
                {t("login.tagline")}
              </p>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-white/15 pt-5 text-xs text-emerald-100/70">
              <span>© 2026 SAAT R&D CENTER</span>
              <span className="flex items-center gap-1.5 text-lime-200/90">
                <ShieldCheck size={15} /> Built for cleaner cities
              </span>
            </div>
          </div>

          {/* Language switcher overlaps the hero on mobile so it stays visible */}
          <div className="absolute right-4 top-4 z-20 lg:hidden">
            <LanguageSwitcher />
          </div>
        </div>

        {/* RIGHT FORM */}
        <div className="relative flex w-full flex-col justify-center px-5 py-8 sm:px-10 sm:py-10 lg:w-[52%] lg:px-16 lg:py-10 xl:px-20">
          {/* Desktop language switcher */}
          <div className="absolute right-6 top-6 hidden sm:right-10 sm:top-8 lg:block">
            <LanguageSwitcher />
          </div>

          <div className="mx-auto w-full max-w-md">
            {/* Logo */}
            <div className="mb-6 flex justify-center lg:mb-7">
              <img
                src={logoImg}
                alt="SAAT"
                className="h-16 w-16 rounded-full object-cover shadow-md ring-4 ring-emerald-50 dark:ring-emerald-900/40 sm:h-20 sm:w-20"
              />
            </div>

            <h2 className="m-0 text-center text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
              {t("login.welcomeBack")}
            </h2>
            <p className="m-0 mt-2 text-center text-sm text-slate-500 dark:text-slate-400">
              {t("login.signInSubtitle")}
            </p>

            {error && (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-3 text-center text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-5 sm:mt-9">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t("login.email")}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    placeholder="owner@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    autoComplete="username"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10 disabled:bg-slate-50 dark:border-slate-600 dark:bg-slate-800/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:focus:bg-slate-800 dark:disabled:bg-slate-800/60"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t("login.password")}
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder={t("login.passwordPlaceholder")}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                    autoComplete="current-password"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3.5 pl-11 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10 disabled:bg-slate-50 dark:border-slate-600 dark:bg-slate-800/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:focus:bg-slate-800 dark:disabled:bg-slate-800/60"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={loading}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer border-none bg-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center">
                <input
                  id="remember"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={loading}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600 dark:border-slate-600 dark:bg-slate-800"
                />
                <label
                  htmlFor="remember"
                  className="ml-2.5 cursor-pointer text-sm text-slate-600 dark:text-slate-400"
                >
                  {t("login.rememberMe")}
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="group flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-none bg-emerald-800 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/15 transition hover:bg-emerald-900 hover:shadow-xl hover:shadow-emerald-900/20 disabled:opacity-70 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                {loading ? t("login.signingIn") : t("login.signIn")}
                {!loading && (
                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
