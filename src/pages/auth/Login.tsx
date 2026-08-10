import React, { useState, useEffect } from 'react';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/auth.service';
import { useUser } from '../../contexts/UserContext';
import { clearAuthTokens } from '../../utils/auth';

import logoImg from '../../assets/saat.jpg';
import heroImg from '../../assets/smartbin.png';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const { refreshProfile } = useUser();

  useEffect(() => {
    const savedEmail = localStorage.getItem('rememberedEmail');
    const savedRememberMe = localStorage.getItem('rememberMe') === 'true';

    if (savedRememberMe && savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setError('');
  setLoading(true);

  try {
    await authService.login({ email, password, rememberMe });

    if (rememberMe) {
      localStorage.setItem('rememberedEmail', email);
      localStorage.setItem('rememberMe', 'true');
    } else {
      localStorage.removeItem('rememberedEmail');
      localStorage.removeItem('rememberMe');
    }

    await refreshProfile();
    navigate('/owner/dashboard');
  } catch (err: any) {
    clearAuthTokens();
    setError(err.message || 'Login failed');
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4 sm:p-6">
      <div className="flex w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl">
        {/* LEFT SIDE */}
        <div className="relative hidden w-[45%] overflow-hidden bg-emerald-800 lg:block">
          <img
            src={heroImg}
            alt="Smart Bin"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-60"
          />
          <div className="absolute inset-0 bg-emerald-900/70" />
          <div className="relative z-10 flex h-full flex-col justify-between p-10 text-white">
            <div>
              <h1 className="text-4xl font-bold leading-tight m-0">
                Join Us
                <br />
                Today
              </h1>
              <p className="mt-4 max-w-xs text-emerald-100 text-base m-0">
                Smart waste management for a cleaner Cambodia
              </p>
            </div>
            <p className="text-sm text-emerald-200/80 m-0">© 2026 SmartBin • SAAT R&D CENTER</p>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="flex w-full flex-col justify-center px-8 py-12 sm:px-12 lg:w-[55%] lg:px-16">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8 flex justify-center">
              <img src={logoImg} alt="SAAT" className="h-16 w-16 object-contain" />
            </div>
            <h2 className="text-3xl font-bold text-slate-900 m-0 text-center">Welcome Back</h2>
            <p className="mt-2 text-sm text-slate-500 m-0 text-center">Sign in to your account</p>

            {error && (
              <div className="mt-6 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    placeholder="admin@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    autoComplete="username"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:bg-slate-50 disabled:text-slate-400"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-700">Password</label>
                  <a href="#" className="text-sm font-medium text-emerald-700 hover:underline">
                    Forgot Password?
                  </a>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-11 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:bg-slate-50 disabled:text-slate-400"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={loading}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 bg-transparent border-none cursor-pointer disabled:opacity-50"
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
                  className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600 disabled:opacity-50"
                />
                <label htmlFor="remember" className="ml-2.5 text-sm text-slate-600 cursor-pointer">
                  Remember me
                </label>
              </div>


              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-emerald-800 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-900 border-none cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
