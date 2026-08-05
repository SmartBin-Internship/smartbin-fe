import React, { useState, useEffect } from "react";
import {
  Camera,
  Save,
  Bell,
  RefreshCw,
  Lock,
  User,
  Link as LinkIcon,
  Eye,
  EyeOff,
} from "lucide-react";
import { useUser } from "../../../contexts/UserContext";
import { authService } from "../../../services/auth.service";
import { userService } from "../../../services/user.service";

export const SettingsPage: React.FC = () => {
  const { user, updateUser } = useUser();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    role: "Owner",
    avatar: "",
  });

  const [showAvatarUrlInput, setShowAvatarUrlInput] = useState(false);
  const [avatarUrlDraft, setAvatarUrlDraft] = useState("");

  // ✅ Load from localStorage
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem("notificationPrefs");
    return saved
      ? JSON.parse(saved)
      : { binFull: true, deviceOffline: true, lowBattery: true };
  });

  const [autoRefresh, setAutoRefresh] = useState(() => {
    const saved = localStorage.getItem("autoRefresh");
    return saved !== null ? saved === "true" : true;
  });

  const [password, setPassword] = useState({
    current: "",
    newPass: "",
    confirm: "",
  });

  const [showPassword, setShowPassword] = useState({
    current: false,
    newPass: false,
    confirm: false,
  });

  const toggleShowPassword = (field: keyof typeof showPassword) => {
    setShowPassword((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  // ✅ Persist notifications
  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications((prev: typeof notifications) => {
      const next = { ...prev, [key]: !prev[key] };
      localStorage.setItem("notificationPrefs", JSON.stringify(next));
      return next;
    });
  };

  // ✅ Persist auto-refresh
  const toggleAutoRefresh = () => {
    setAutoRefresh((prev) => {
      const next = !prev;
      localStorage.setItem("autoRefresh", String(next));
      return next;
    });
  };

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (user) {
      setForm({
        fullName: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        role: user.role || "Owner",
        avatar: user.avatar_url || "",
      });
    }
  }, [user]);

  const handleOpenAvatarUrlInput = () => {
    setAvatarUrlDraft(form.avatar || "");
    setShowAvatarUrlInput(true);
  };

  const handleConfirmAvatarUrl = () => {
    const url = avatarUrlDraft.trim();
    setForm((prev) => ({ ...prev, avatar: url }));
    setShowAvatarUrlInput(false);
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const payload: {
        name: string;
        phone?: string | null;
        avatar_url?: string | null;
      } = {
        name: form.fullName,
      };

      if (form.phone.trim()) {
        payload.phone = form.phone.trim();
      } else {
        payload.phone = null;
      }

      if (form.avatar.trim()) {
        payload.avatar_url = form.avatar.trim();
      } else {
        payload.avatar_url = null;
      }

      const updatedUser = await userService.updateProfile(payload);
      updateUser(updatedUser);
      setMessage({ type: "success", text: "Profile updated successfully!" });
    } catch (err: any) {
      setMessage({
        type: "error",
        text: err.message || "Failed to update profile",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePassword = async () => {
    setMessage(null);

    if (password.newPass !== password.confirm) {
      setMessage({ type: "error", text: "New passwords do not match" });
      return;
    }

    if (password.newPass.length < 8) {
      setMessage({
        type: "error",
        text: "Password must be at least 8 characters",
      });
      return;
    }

    setSaving(true);
    try {
      await userService.changePassword(password.current, password.newPass);
      setMessage({
        type: "success",
        text: "Password changed! Please login again.",
      });

      setTimeout(() => {
        authService.logout();
        window.location.href = "/#/login";
      }, 1500);
    } catch (err: any) {
      setMessage({
        type: "error",
        text: err.message || "Failed to change password",
      });
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition";

  const disabledInputClass =
    "w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/40 px-3.5 py-2.5 text-sm text-slate-600 dark:text-slate-300 cursor-not-allowed";

  return (
    <div className="space-y-6 text-left">
      <div>
        <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100 m-0 sm:text-xl">
          Account Settings
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 m-0 mt-1">
          Manage your personal profile and preferences
        </p>
      </div>

      {message && (
        <div
          className={`rounded-xl p-3 text-sm ${
            message.type === "success"
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-800"
              : "bg-red-50 text-red-700 border border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* PERSONAL PROFILE   */}
      <div className="roundsame as yoursed-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] p-6">
        {/* (avatar + form fields + save button */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100 m-0">
              Personal Profile
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 m-0 mt-0.5">
              Manage your identity and account information
            </p>
          </div>
          <button
            onClick={handleSaveProfile}
            disabled={saving}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 border-none cursor-pointer self-start disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>

        <div className="flex flex-col gap-8 lg:flex-row">
          <div className="flex flex-col items-center gap-3 lg:w-48 shrink-0">
            <div className="relative">
              <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700 text-slate-500">
                {form.avatar ? (
                  <img
                    key={form.avatar}
                    src={form.avatar}
                    alt="Avatar"
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                    onLoad={(e) => {
                      (e.target as HTMLImageElement).style.display = "block";
                    }}
                  />
                ) : (
                  <User className="h-12 w-12" />
                )}
              </div>
              <button
                onClick={handleOpenAvatarUrlInput}
                className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-700 text-white hover:bg-emerald-800 border-none cursor-pointer shadow-md"
                title="Set avatar from URL"
              >
                <Camera className="h-4 w-4" />
              </button>
            </div>

            {showAvatarUrlInput ? (
              <div className="w-full space-y-2">
                <div className="flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5">
                  <LinkIcon className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <input
                    type="url"
                    autoFocus
                    value={avatarUrlDraft}
                    onChange={(e) => setAvatarUrlDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleConfirmAvatarUrl();
                      if (e.key === "Escape") setShowAvatarUrlInput(false);
                    }}
                    placeholder="https://example.com/photo.jpg"
                    className="w-full bg-transparent text-[11px] outline-none text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleConfirmAvatarUrl}
                    className="flex-1 rounded-lg bg-emerald-700 px-2 py-1 text-[10px] font-semibold text-white border-none cursor-pointer hover:bg-emerald-800"
                  >
                    Use this URL
                  </button>
                  <button
                    onClick={() => setShowAvatarUrlInput(false)}
                    className="flex-1 rounded-lg border border-slate-200 dark:border-slate-600 px-2 py-1 text-[10px] font-semibold text-slate-600 dark:text-slate-300 bg-transparent cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-slate-400 m-0">
                Click camera to set a photo URL
              </p>
            )}
          </div>

          <div className="flex-1 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Full Name
              </label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Role
              </label>
              <input type="text" value={form.role} disabled className={disabledInputClass} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Email Address
              </label>
              <input type="email" value={form.email} disabled className={disabledInputClass} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Phone Number
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Notification + Dashboard Preferences */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] p-6">
          <div className="mb-5">
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100 m-0 flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Notification Preferences
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 m-0 mt-0.5">
              Choose which alerts you want to receive
            </p>
          </div>

          <div className="space-y-5">
            {[
              { key: "binFull", label: "Bin Full Alerts", desc: "Notify when a bin reaches 90% capacity" },
              { key: "deviceOffline", label: "Device Offline", desc: "Alert if a bin loses network connectivity" },
              { key: "lowBattery", label: "Low Battery Warning", desc: "Notify when battery drops below 20%" },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100 m-0">
                    {item.label}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 m-0">
                    {item.desc}
                  </p>
                </div>
                <button
                  onClick={() => toggleNotification(item.key as keyof typeof notifications)}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors border-none cursor-pointer ${
                    notifications[item.key as keyof typeof notifications]
                      ? "bg-emerald-600"
                      : "bg-slate-300 dark:bg-slate-600"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                      notifications[item.key as keyof typeof notifications]
                        ? "translate-x-5"
                        : ""
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>


        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] p-6">
          <div className="mb-5">
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100 m-0 flex items-center gap-2">
              <RefreshCw className="h-4 w-4" />
              Dashboard Preferences
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 m-0 mt-0.5">
              Customize how data is refreshed
            </p>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-100 m-0">
                Auto-Refresh Data
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 m-0">
                Automatically update bin data every 5 minutes
              </p>
            </div>
            <button
              onClick={toggleAutoRefresh}
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors border-none cursor-pointer ${
                autoRefresh ? "bg-emerald-600" : "bg-slate-300 dark:bg-slate-600"
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                  autoRefresh ? "translate-x-5" : ""
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Security & Password — same as yours */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] p-6">
        <div className="mb-5">
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100 m-0 flex items-center gap-2">
            <Lock className="h-4 w-4" />
            Security & Password
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 m-0 mt-0.5">
            Keep your account secure with a strong password
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {(["current", "newPass", "confirm"] as const).map((field) => (
            <div key={field}>
              <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">
                {field === "current"
                  ? "Current Password"
                  : field === "newPass"
                  ? "New Password"
                  : "Confirm Password"}
              </label>
              <div className="relative">
                <input
                  type={showPassword[field] ? "text" : "password"}
                  value={password[field]}
                  onChange={(e) =>
                    setPassword({ ...password, [field]: e.target.value })
                  }
                  className={`${inputClass} pr-10`}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => toggleShowPassword(field)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-transparent border-none cursor-pointer p-0"
                >
                  {showPassword[field] ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            onClick={handleUpdatePassword}
            disabled={saving}
            className="rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 border-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? "Updating..." : "Update Password"}
          </button>
        </div>
      </div>
    </div>
  );
};
