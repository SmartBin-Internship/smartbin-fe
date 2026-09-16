import React, { useState, useEffect } from "react";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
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
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4 transition-colors dark:bg-[#0B1220] sm:p-6 lg:p-8">
      <div className="flex w-full max-w-6xl overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-slate-200/60 transition-colors dark:bg-[#111827] dark:ring-slate-700/80">
        {/* Left hero — always dark/brand, does NOT change with light/dark mode */}
        <div className="relative hidden w-[46%] overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-950 lg:block">
          <img
            src={heroImg}
            alt="Smart Bin"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-20"
          />
          {/* Vignette gradient instead of a flat color wash — gives depth instead of a bright green tint */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-emerald-950/60 to-emerald-900/30" />

          <div className="relative z-10 flex h-full flex-col justify-between p-10 text-white xl:p-12">
            <div>
              <span className="inline-block rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-wide text-emerald-100 backdrop-blur-sm">
                {t("login.badge", "Smart Waste Management")}
              </span>

              <h1 className="m-0 mt-5 text-4xl font-bold leading-tight xl:text-5xl">
                {t("login.joinUs")}
                <br />
                {t("login.today")}
              </h1>
              <p className="m-0 mt-4 max-w-sm text-base text-emerald-100/90 xl:text-lg">
                {t("login.tagline")}
              </p>
            </div>
            <p className="m-0 text-sm text-emerald-200/70">
              © 2026 SmartBin • SAAT R&D CENTER
            </p>
          </div>
        </div>

        {/* Right form */}
        <div className="relative flex w-full flex-col justify-center px-8 py-12 sm:px-12 lg:w-[54%] lg:px-14 xl:px-16">
          <div className="absolute right-6 top-6 sm:right-10">
            <LanguageSwitcher />
          </div>

          <div className="mx-auto w-full max-w-md">
            <div className="mb-8 flex justify-center">
              {/* Fixed: saat.jpg has a baked-in white background. rounded-2xl
                  + object-contain let that white square show plainly on
                  dark mode's dark card background. rounded-full +
                  object-cover crops out the square corners; the ring gives
                  it a deliberate edge instead of looking like a mistake. */}
              <img
                src={logoImg}
                alt="SAAT"
                className="h-16 w-16 rounded-full object-cover shadow-sm ring-1 ring-slate-200 dark:ring-slate-600"
              />
            </div>

            <h2 className="m-0 text-center text-3xl font-bold text-slate-900 dark:text-slate-50">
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

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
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
                    className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:disabled:bg-slate-800/60"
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
                    className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:disabled:bg-slate-800/60"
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
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-none bg-emerald-800 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:opacity-70 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                {loading ? t("login.signingIn") : t("login.signIn")}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
