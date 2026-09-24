import React, { useState, useEffect, useRef } from "react";
import {
  Camera,
  Save,
  Bell,
  RefreshCw,
  Lock,
  Link as LinkIcon,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Monitor,
  Smartphone,
  Tablet,
  Globe,
  Mail,
  Phone,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { useUser } from "../../../contexts/UserContext";
import { authService } from "../../../services/auth.service";
import { userService } from "../../../services/user.service";
import type { LoginHistoryItem } from "../../../types/user";
import {
  getNotificationPrefs,
  setNotificationPrefs,
  getAutoRefresh,
  setAutoRefresh as saveAutoRefresh,
  getRefreshIntervalMinutes,
  setRefreshIntervalMinutes,
  type NotificationPrefs,
} from "../../../utils/ownerPrefs";

function resolveAvatarUrl(avatar: string | null | undefined): string | null {
  if (!avatar?.trim()) return null;
  let value = avatar.trim();

  if (
    value.startsWith("blob:") ||
    value.startsWith("http://") ||
    value.startsWith("https://")
  ) {
    return value;
  }

  value = value.replace(/^g\/uploads\//i, "/uploads/");
  if (!value.startsWith("/")) value = `/${value}`;

  const apiBase = (import.meta.env.VITE_API_URL || "http://localhost:3000")
    .replace(/\/$/, "")
    .replace(/\/api$/i, "");

  return `${apiBase}${value}`;
}

type DeviceKind = "mobile" | "tablet" | "desktop" | "api" | "unknown";

function parseDevice(ua?: string | null): { label: string; kind: DeviceKind } {
  if (!ua?.trim()) {
    return { label: "Unknown device", kind: "unknown" };
  }
  if (/PostmanRuntime/i.test(ua)) {
    return { label: "Postman", kind: "api" };
  }
  if (/axios|node-fetch|python-requests|^curl\//i.test(ua)) {
    return { label: "API Client", kind: "api" };
  }
  let browser = "Browser";
  let major = "";
  const isCurrentBrowser =
    typeof navigator !== "undefined" && ua === navigator.userAgent;
  const isBrave =
    /Brave\/([\d.]+)/i.test(ua) || (isCurrentBrowser && "brave" in navigator);
  if (isBrave) {
    browser = "Brave";
    major = ua.match(/Chrome\/([\d.]+)/i)?.[1]?.split(".")[0] ?? "";
  } else if (/Edg\/([\d.]+)/i.test(ua)) {
    browser = "Edge";
    major = ua.match(/Edg\/([\d.]+)/i)?.[1]?.split(".")[0] ?? "";
  } else if (/Chrome\/([\d.]+)/i.test(ua) && !/Edg/i.test(ua)) {
    browser = "Chrome";
    major = ua.match(/Chrome\/([\d.]+)/i)?.[1]?.split(".")[0] ?? "";
  } else if (/Firefox\/([\d.]+)/i.test(ua)) {
    browser = "Firefox";
    major = ua.match(/Firefox\/([\d.]+)/i)?.[1]?.split(".")[0] ?? "";
  } else if (
    /Safari/i.test(ua) &&
    /Version\/([\d.]+)/i.test(ua) &&
    !/Chrome|Chromium|Edg/i.test(ua)
  ) {
    browser = "Safari";
    major = ua.match(/Version\/([\d.]+)/i)?.[1]?.split(".")[0] ?? "";
  }
  let os = "";
  if (/Windows NT 10/i.test(ua)) os = "Windows";
  else if (/Windows NT 6.3/i.test(ua)) os = "Windows 8.1";
  else if (/Windows NT 6.1/i.test(ua)) os = "Windows 7";
  else if (/Mac OS X|Macintosh/i.test(ua)) os = "macOS";
  else if (/Android ([\d.]+)/i.test(ua)) {
    const v = ua.match(/Android ([\d.]+)/i)?.[1] ?? "";
    os = v ? `Android ${v}` : "Android";
  } else if (/iPhone|iPad|iPod/i.test(ua)) {
    const raw = ua.match(/OS ([\d_]+)/i)?.[1]?.replace(/_/g, ".") ?? "";
    const short = raw.split(".").slice(0, 2).join(".");
    os = short ? `iOS ${short}` : "iOS";
  } else if (/Linux/i.test(ua)) os = "Linux";
  const isTablet = /iPad|Android(?!.*Mobile)|Tablet/i.test(ua);
  const isMobile =
    !isTablet &&
    /Mobile|iPhone|iPod|Android.*Mobile|BlackBerry|IEMobile/i.test(ua);
  const kind: DeviceKind = isTablet
    ? "tablet"
    : isMobile
      ? "mobile"
      : "desktop";
  const browserLabel = major ? `${browser} ${major}` : browser;
  const label = [browserLabel, os].filter(Boolean).join(" · ");
  return { label: label || "Unknown device", kind };
}

function formatLoginTime(iso: string, language: string): string {
  try {
    return new Date(iso).toLocaleString(language, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === "object" && "response" in err) {
    const ax = err as {
      response?: { data?: { message?: string } };
      message?: string;
    };
    return ax.response?.data?.message || ax.message || fallback;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}

function getPasswordRules(password: string) {
  return {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
  };
}

function isPasswordStrong(password: string): boolean {
  const r = getPasswordRules(password);
  return r.minLength && r.hasUpper && r.hasLower && r.hasNumber;
}

type PasswordFieldKey = "current" | "newPass" | "confirm";

export const SettingsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user, updateUser, refreshProfile } = useUser();
  const userId = user?.id ?? null;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    role: "Owner",
    avatar: "",
  });
  const [showAvatarUrlInput, setShowAvatarUrlInput] = useState(false);
  const [avatarUrlDraft, setAvatarUrlDraft] = useState("");
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationPrefs>(() =>
    getNotificationPrefs(userId),
  );
  const [autoRefresh, setAutoRefreshState] = useState(() =>
    getAutoRefresh(userId),
  );
  const [refreshInterval, setRefreshIntervalState] = useState(() =>
    String(getRefreshIntervalMinutes(userId)),
  );
  const [loginHistory, setLoginHistory] = useState<LoginHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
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
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  // Tracks which device groups are currently expanded in the login history list
  const [expandedDevices, setExpandedDevices] = useState<Set<string>>(
    () => new Set(),
  );

  useEffect(() => {
    setNotifications(getNotificationPrefs(user?.id));
    setAutoRefreshState(getAutoRefresh(user?.id));
    setRefreshIntervalState(String(getRefreshIntervalMinutes(user?.id)));
  }, [user?.id]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setHistoryLoading(true);
        const rows = await userService.getLoginHistory(15);
        if (!cancelled) setLoginHistory(Array.isArray(rows) ? rows : []);
      } catch {
        if (!cancelled) setLoginHistory([]);
      } finally {
        if (!cancelled) setHistoryLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    setForm({
      fullName: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      role: user.role || "Owner",
      avatar: user.avatar_url || "",
    });
    if (user.avatar_url) {
      setPendingFile(null);
      setLocalPreview((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    }
  }, [user]);

  useEffect(() => {
    const url = localPreview;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [localPreview]);

  const baselineForm = {
    fullName: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    role: user?.role || "Owner",
    avatar: user?.avatar_url || "",
  };

  const MAX_PER_DEVICE = 3;

  type GroupedLogin = {
    key: string;
    label: string;
    kind: DeviceKind;
    latestAt: string;
    entries: LoginHistoryItem[];
    total: number;
  };

  const groupedLoginHistory = React.useMemo<GroupedLogin[]>(() => {
    if (!loginHistory.length) return [];

    const groups = new Map<string, LoginHistoryItem[]>();

    for (const row of loginHistory) {
      const { label } = parseDevice(row.userAgent);
      const key = `${label}|${row.success}`;
      const bucket = groups.get(key);
      if (bucket) bucket.push(row);
      else groups.set(key, [row]);
    }

    const result: GroupedLogin[] = [];

    for (const [key, rows] of groups) {
      const sorted = [...rows].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
      const { label, kind } = parseDevice(sorted[0].userAgent);

      result.push({
        key,
        label,
        kind,
        latestAt: sorted[0].createdAt,
        entries: sorted,
        total: sorted.length,
      });
    }

    result.sort(
      (a, b) => new Date(b.latestAt).getTime() - new Date(a.latestAt).getTime(),
    );

    return result;
  }, [loginHistory]);

  const toggleDeviceExpanded = (key: string) => {
    setExpandedDevices((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const isDirty =
    form.fullName !== baselineForm.fullName ||
    form.phone !== baselineForm.phone ||
    form.avatar !== baselineForm.avatar ||
    pendingFile !== null;

  const passwordRules = getPasswordRules(password.newPass);
  const canUpdatePassword =
    password.current.length > 0 &&
    isPasswordStrong(password.newPass) &&
    password.newPass === password.confirm &&
    password.current !== password.newPass;

  const toggleShowPassword = (field: PasswordFieldKey) => {
    setShowPassword((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handlePasswordChange = (field: PasswordFieldKey, value: string) => {
    setPassword((prev) => ({ ...prev, [field]: value }));
  };

  const toggleNotification = (key: keyof NotificationPrefs) => {
    setNotifications((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      setNotificationPrefs(next, user?.id);
      return next;
    });
  };

  const toggleAutoRefresh = () => {
    setAutoRefreshState((prev) => {
      const next = !prev;
      saveAutoRefresh(next, user?.id);
      return next;
    });
  };

  const onRefreshIntervalChange = (value: string) => {
    setRefreshIntervalState(value);
    setRefreshIntervalMinutes(Number(value), user?.id);
  };

  const handleOpenAvatarUrlInput = () => {
    setAvatarUrlDraft(form.avatar || "");
    setShowAvatarUrlInput(true);
  };

  const handleConfirmAvatarUrl = () => {
    if (localPreview) URL.revokeObjectURL(localPreview);
    setLocalPreview(null);
    setPendingFile(null);
    setForm((prev) => ({ ...prev, avatar: avatarUrlDraft.trim() }));
    setShowAvatarUrlInput(false);
  };

  const handlePickFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setMessage({
        type: "error",
        text: t("settings.avatarInvalidType", {
          defaultValue: "Please choose an image file (JPEG, PNG, WebP, GIF)",
        }),
      });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setMessage({
        type: "error",
        text: t("settings.avatarTooLarge", {
          defaultValue: "Image must be 2MB or smaller",
        }),
      });
      return;
    }
    if (localPreview) URL.revokeObjectURL(localPreview);
    const preview = URL.createObjectURL(file);
    setLocalPreview(preview);
    setPendingFile(file);
    setShowAvatarUrlInput(false);
    setMessage(null);
  };

  const resetForm = () => {
    if (localPreview) URL.revokeObjectURL(localPreview);
    setLocalPreview(null);
    setPendingFile(null);
    setForm(baselineForm);
    setShowAvatarUrlInput(false);
    setAvatarUrlDraft("");
    setMessage(null);
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    setMessage(null);
    try {
      if (pendingFile) {
        const uploaded = await userService.uploadAvatar(pendingFile);
        const serverAvatar = uploaded?.avatar_url ?? null;

        if (!serverAvatar) {
          throw new Error(
            t("settings.avatarNoUrl", {
              defaultValue:
                "Upload succeeded but no avatar_url returned. Check POST /users/profile/avatar.",
            }),
          );
        }

        await userService.updateProfile({
          name: form.fullName,
          phone: form.phone.trim() ? form.phone.trim() : null,
        });

        if (localPreview) URL.revokeObjectURL(localPreview);
        setLocalPreview(null);
        setPendingFile(null);

        updateUser({
          name: form.fullName,
          phone: form.phone.trim() ? form.phone.trim() : null,
          avatar_url: serverAvatar,
        });
        setForm((prev) => ({
          ...prev,
          fullName: form.fullName,
          phone: form.phone.trim(),
          avatar: serverAvatar,
        }));

        await refreshProfile();

        setMessage({ type: "success", text: t("settings.profileSuccess") });
        return;
      }

      const payload: {
        name: string;
        phone?: string | null;
        avatar_url?: string | null;
      } = {
        name: form.fullName,
        phone: form.phone.trim() ? form.phone.trim() : null,
      };
      if (form.avatar !== baselineForm.avatar) {
        const trimmed = form.avatar.trim();
        if (!trimmed) {
          payload.avatar_url = null;
        } else if (
          trimmed.startsWith("http://") ||
          trimmed.startsWith("https://")
        ) {
          payload.avatar_url = trimmed;
        }
      }
      const updatedUser = await userService.updateProfile(payload);
      const nextAvatar = updatedUser.avatar_url ?? payload.avatar_url ?? null;
      updateUser({
        ...updatedUser,
        avatar_url: nextAvatar,
      });
      setForm({
        fullName: updatedUser.name || form.fullName,
        email: updatedUser.email || form.email,
        phone: updatedUser.phone || "",
        role: updatedUser.role || form.role,
        avatar: nextAvatar || "",
      });
      setMessage({ type: "success", text: t("settings.profileSuccess") });
    } catch (err: unknown) {
      setMessage({
        type: "error",
        text: getErrorMessage(err, t("settings.profileError")),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePassword = async () => {
    setMessage(null);
    if (password.newPass !== password.confirm) {
      setMessage({ type: "error", text: t("settings.passwordsDoNotMatch") });
      return;
    }
    if (!isPasswordStrong(password.newPass)) {
      setMessage({
        type: "error",
        text: t("settings.passwordWeak", {
          defaultValue:
            "Password must be at least 8 characters and include uppercase, lowercase, and a number.",
        }),
      });
      return;
    }
    if (password.current === password.newPass) {
      setMessage({
        type: "error",
        text: t("settings.passwordSameAsCurrent", {
          defaultValue: "New password must be different from current password",
        }),
      });
      return;
    }
    setSaving(true);
    try {
      await userService.changePassword(password.current, password.newPass);
      setMessage({ type: "success", text: t("settings.passwordChanged") });
      setPassword({ current: "", newPass: "", confirm: "" });
      setTimeout(() => {
        authService.logout();
        window.location.replace("/login");
      }, 1500);
    } catch (err: unknown) {
      setMessage({
        type: "error",
        text: getErrorMessage(err, t("settings.profileError")),
      });
    } finally {
      setSaving(false);
    }
  };

  const avatarSrc = localPreview || resolveAvatarUrl(form.avatar);
  const inputClass =
    "w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800/80 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition";
  const disabledInputClass =
    "w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/40 px-3.5 py-2.5 text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed select-none";
  const prefRowClass =
    "flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50 p-3 transition hover:bg-slate-100/80 dark:border-slate-600/80 dark:bg-slate-800/50 dark:hover:bg-slate-800/80";
  const prefTitleClass =
    "m-0 text-xs font-semibold text-slate-800 dark:text-slate-100";
  const prefDescClass = "m-0 text-[11px] text-slate-500 dark:text-slate-400";

  const notificationItems = [
    {
      key: "binFull" as const,
      label: t("settings.binFullAlerts"),
      desc: t("settings.binFullDesc"),
    },
    {
      key: "deviceOffline" as const,
      label: t("settings.deviceOfflineAlerts"),
      desc: t("settings.deviceOfflineDesc"),
    },
    {
      key: "lowBattery" as const,
      label: t("settings.lowBatteryWarning"),
      desc: t("settings.lowBatteryDesc"),
    },
  ];

  const passwordFields: { key: PasswordFieldKey; label: string }[] = [
    { key: "current", label: t("settings.currentPassword") },
    { key: "newPass", label: t("settings.newPassword") },
    { key: "confirm", label: t("settings.confirmPassword") },
  ];

  const ruleItems = [
    {
      ok: passwordRules.minLength,
      label: t("settings.ruleMinLength", {
        defaultValue: "At least 8 characters",
      }),
    },
    {
      ok: passwordRules.hasUpper,
      label: t("settings.ruleUppercase", {
        defaultValue: "At least one uppercase letter (A–Z)",
      }),
    },
    {
      ok: passwordRules.hasLower,
      label: t("settings.ruleLowercase", {
        defaultValue: "At least one lowercase letter (a–z)",
      }),
    },
    {
      ok: passwordRules.hasNumber,
      label: t("settings.ruleNumber", {
        defaultValue: "At least one number (0–9)",
      }),
    },
  ];

  const roleLabel =
    form.role?.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) ||
    "Owner";
  const profileInitials = (form.fullName || user?.name || "Owner")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <motion.div
      className="space-y-6 text-left"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
    >
      <div>
        <h1 className="m-0 text-xl font-bold text-slate-900 dark:text-slate-100 sm:text-2xl">
          {t("settings.title")}
        </h1>
        <p className="m-0 mt-1 text-xs text-slate-500 dark:text-slate-400">
          {t("settings.subtitle")}
        </p>
      </div>

      {message && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex items-center gap-2 rounded-xl border p-3.5 text-xs font-semibold shadow-xs ${
            message.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
              : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{message.text}</span>
        </motion.div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <aside className="xl:col-span-4">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="sticky top-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-slate-700 dark:bg-[#1E293B]"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={handleFileChange}
            />
            <div className="relative h-40 overflow-hidden bg-[linear-gradient(135deg,#064e3b_0%,#047857_52%,#0f766e_100%)] px-6 dark:bg-[linear-gradient(135deg,#022c22_0%,#065f46_55%,#115e59_100%)]">
              <div className="absolute -right-10 -top-16 h-44 w-44 rounded-full border border-white/10" />
              <div className="absolute -right-2 -top-8 h-32 w-32 rounded-full border border-white/10" />
              <div className="absolute inset-x-6 top-5 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-100/80">
                <span>Account profile</span>
                <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 tracking-[0.12em] text-white backdrop-blur-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_0_4px_rgba(110,231,183,0.15)]" />
                  {t("settings.activeAccount", { defaultValue: "Active" })}
                </span>
              </div>
            </div>
            <div className="flex flex-col items-center px-6 pb-8 text-center">
              <div className="relative -mt-18">
                <button
                  type="button"
                  onClick={() => {
                    if (avatarSrc) setPreviewOpen(true);
                  }}
                  disabled={!avatarSrc}
                  className={`flex h-36 w-36 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-4xl font-bold text-emerald-700 shadow-lg ring-4 ring-white transition dark:bg-emerald-900 dark:text-emerald-200 dark:ring-[#1E293B] ${
                    avatarSrc
                      ? "cursor-pointer hover:ring-emerald-400/60"
                      : "cursor-default"
                  }`}
                  title={
                    avatarSrc
                      ? t("settings.viewPhoto", {
                          defaultValue: "View profile photo",
                        })
                      : undefined
                  }
                >
                  {avatarSrc ? (
                    <img
                      key={avatarSrc}
                      src={avatarSrc}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    profileInitials
                  )}
                </button>
                <button
                  type="button"
                  onClick={handlePickFile}
                  disabled={saving}
                  className="absolute bottom-0 right-0 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-emerald-600 text-white shadow-md transition hover:bg-emerald-700 disabled:opacity-50 dark:border-[#1E293B]"
                  title={t("settings.uploadPhoto", {
                    defaultValue: "Upload from computer",
                  })}
                >
                  <Camera className="h-5 w-5" />
                </button>
              </div>
              <h2 className="m-0 mt-4 max-w-full truncate text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {form.fullName || user?.name || "Owner"}
              </h2>
              <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-emerald-600 shadow-[0_0_12px_rgba(16,185,129,0.2)] backdrop-blur-md dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-400">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
                </span>
                <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent dark:from-emerald-400 dark:to-teal-300">
                  {roleLabel}
                </span>
              </div>
              <div className="mt-6 w-full divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-slate-50/70 text-left dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-800/40">
                <div className="flex items-center gap-3 px-3.5 py-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-sm dark:bg-slate-700 dark:text-emerald-400">
                    <Mail className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 truncate text-xs font-medium text-slate-600 dark:text-slate-300">
                    {form.email || "—"}
                  </span>
                </div>
                {form.phone ? (
                  <div className="flex items-center gap-3 px-3.5 py-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-sm dark:bg-slate-700 dark:text-emerald-400">
                      <Phone className="h-4 w-4" />
                    </span>
                    <span className="truncate text-xs font-medium text-slate-600 dark:text-slate-300">
                      {form.phone}
                    </span>
                  </div>
                ) : null}
              </div>
              <div className="mt-5 flex w-full flex-col gap-2">
                <button
                  type="button"
                  onClick={handlePickFile}
                  disabled={saving}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <Camera className="h-3.5 w-3.5" />
                  {t("settings.uploadPhoto", {
                    defaultValue: "Upload from computer",
                  })}
                </button>
                <button
                  type="button"
                  onClick={handleOpenAvatarUrlInput}
                  disabled={saving}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-transparent px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-emerald-400 hover:text-emerald-700 disabled:opacity-50 dark:border-slate-600 dark:text-slate-300 dark:hover:border-emerald-600 dark:hover:text-emerald-400"
                >
                  <LinkIcon className="h-3.5 w-3.5" />
                  {t("settings.useImageUrl", {
                    defaultValue: "Or use image URL",
                  })}
                </button>
              </div>
              {showAvatarUrlInput && (
                <div className="mt-4 w-full space-y-2 text-left">
                  <input
                    type="url"
                    value={avatarUrlDraft}
                    onChange={(e) => setAvatarUrlDraft(e.target.value)}
                    placeholder="https://..."
                    className={inputClass}
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleConfirmAvatarUrl}
                      className="flex-1 cursor-pointer rounded-lg border-none bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      {t("common.apply", { defaultValue: "Apply" })}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAvatarUrlInput(false)}
                      className="cursor-pointer rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-xs font-semibold text-slate-600 dark:border-slate-600 dark:text-slate-300"
                    >
                      {t("common.cancel", { defaultValue: "Cancel" })}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </aside>

        <div className="space-y-6 xl:col-span-8">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-[#1E293B]"
          >
            <div className="mb-5 border-b border-slate-100 pb-3 dark:border-slate-700">
              <h2 className="m-0 text-sm font-bold text-slate-800 dark:text-slate-100">
                {t("settings.personalInfo", {
                  defaultValue: "Personal information",
                })}
              </h2>
              <p className="m-0 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {t("settings.personalInfoDesc", {
                  defaultValue: "Update your name and contact details.",
                })}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t("settings.fullName")}
                </label>
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) =>
                    setForm({ ...form, fullName: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t("settings.role")}
                </label>
                <input
                  type="text"
                  value={form.role}
                  disabled
                  className={disabledInputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t("settings.emailAddress")}
                </label>
                <input
                  type="email"
                  value={form.email}
                  disabled
                  className={disabledInputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t("settings.phoneNumber")}
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-700">
              <button
                type="button"
                onClick={resetForm}
                disabled={saving || !isDirty}
                className="cursor-pointer rounded-xl border border-slate-200 bg-transparent px-5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {t("settings.discardChanges", {
                  defaultValue: "Discard changes",
                })}
              </button>
              <button
                type="button"
                onClick={() => void handleSaveProfile()}
                disabled={saving || !isDirty}
                className="flex cursor-pointer items-center gap-1.5 rounded-xl border-none bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                {saving ? t("settings.saving") : t("settings.saveChanges")}
              </button>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-[#1E293B]"
            >
              <div className="mb-5 border-b border-slate-100 pb-3 dark:border-slate-700">
                <h2 className="m-0 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
                  <Bell className="h-4 w-4 text-emerald-600" />
                  {t("settings.notificationsTitle")}
                </h2>
                <p className="m-0 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {t("settings.notificationsSubtitle")}
                </p>
              </div>
              <div className="space-y-3">
                {notificationItems.map((item) => (
                  <div key={item.key} className={prefRowClass}>
                    <div className="min-w-0">
                      <p className={prefTitleClass}>{item.label}</p>
                      <p className={prefDescClass}>{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleNotification(item.key)}
                      aria-pressed={notifications[item.key]}
                      className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full border-none transition-colors ${
                        notifications[item.key]
                          ? "bg-emerald-600"
                          : "bg-slate-300 dark:bg-slate-600"
                      }`}
                    >
                      <span
                        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${
                          notifications[item.key] ? "translate-x-5" : ""
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-[#1E293B]"
            >
              <div className="mb-5 border-b border-slate-100 pb-3 dark:border-slate-700">
                <h2 className="m-0 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
                  <RefreshCw className="h-4 w-4 text-emerald-600" />
                  {t("settings.dashboardPrefTitle")}
                </h2>
                <p className="m-0 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {t("settings.dashboardPrefSubtitle")}
                </p>
              </div>
              <div className="space-y-3">
                <div className={prefRowClass}>
                  <div className="min-w-0">
                    <p className={prefTitleClass}>
                      {t("settings.autoRefreshData")}
                    </p>
                    <p className={prefDescClass}>
                      {t("settings.autoRefreshDesc")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={toggleAutoRefresh}
                    aria-pressed={autoRefresh}
                    className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full border-none transition-colors ${
                      autoRefresh
                        ? "bg-emerald-600"
                        : "bg-slate-300 dark:bg-slate-600"
                    }`}
                  >
                    <span
                      className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${
                        autoRefresh ? "translate-x-5" : ""
                      }`}
                    />
                  </button>
                </div>
                {autoRefresh && (
                  <div className={prefRowClass}>
                    <div className="min-w-0">
                      <p className={prefTitleClass}>
                        {t("settings.refreshFrequency", {
                          defaultValue: "Refresh frequency",
                        })}
                      </p>
                      <p className={prefDescClass}>
                        {t("settings.refreshFrequencyDesc", {
                          defaultValue: "How often live data updates",
                        })}
                      </p>
                    </div>
                    <select
                      value={refreshInterval}
                      onChange={(e) => onRefreshIntervalChange(e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-emerald-600 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                    >
                      <option value="1">
                        {t("settings.interval1", { defaultValue: "1 minute" })}
                      </option>
                      <option value="5">
                        {t("settings.interval5", {
                          defaultValue: "5 minutes",
                        })}
                      </option>
                      <option value="15">
                        {t("settings.interval15", {
                          defaultValue: "15 minutes",
                        })}
                      </option>
                    </select>
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-[#1E293B]"
          >
            <div className="mb-5 border-b border-slate-100 pb-3 dark:border-slate-700">
              <h2 className="m-0 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
                <Lock className="h-4 w-4 text-emerald-600" />
                {t("settings.securityTitle")}
              </h2>
              <p className="m-0 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {t("settings.securitySubtitle")}
              </p>
            </div>

            <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-600 dark:bg-slate-800/50">
              <p className="m-0 mb-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                {t("settings.passwordRequirements", {
                  defaultValue: "Password requirements",
                })}
              </p>
              <p className="m-0 mb-3 text-[11px] text-slate-500 dark:text-slate-400">
                {t("settings.passwordRequirementsDesc", {
                  defaultValue:
                    "Your new password must meet all of the following:",
                })}
              </p>
              <ul className="m-0 list-none space-y-1.5 p-0">
                {ruleItems.map((rule) => (
                  <li
                    key={rule.label}
                    className={`flex items-center gap-2 text-[11px] font-medium ${
                      rule.ok
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    <CheckCircle2
                      className={`h-3.5 w-3.5 shrink-0 ${
                        rule.ok ? "opacity-100" : "opacity-30"
                      }`}
                    />
                    {rule.label}
                  </li>
                ))}
              </ul>
            </div>

            {/*
              Native password inputs — the browser handles masking, selection,
              paste, undo, IME, and autofill against the real value. This
              avoids the masked-display-to-real-value transformation bug.
              The reveal toggle switches input type to "text".
            */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {passwordFields.map(({ key, label }) => {
                const isFullVisible = showPassword[key];
                return (
                  <div key={key}>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {label}
                    </label>
                    <div className="relative">
                      <input
                        type={isFullVisible ? "text" : "password"}
                        autoComplete={
                          key === "current"
                            ? "current-password"
                            : "new-password"
                        }
                        value={password[key]}
                        onChange={(e) =>
                          handlePasswordChange(key, e.target.value)
                        }
                        className={`${inputClass} pr-10 font-mono tracking-wide`}
                        placeholder="••••••••"
                        spellCheck={false}
                      />
                      <button
                        type="button"
                        onClick={() => toggleShowPassword(key)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer border-none bg-transparent p-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        title={
                          isFullVisible
                            ? t("settings.hidePassword", {
                                defaultValue: "Hide password",
                              })
                            : t("settings.showPassword", {
                                defaultValue: "Show password",
                              })
                        }
                        aria-label={
                          isFullVisible
                            ? t("settings.hidePassword", {
                                defaultValue: "Hide password",
                              })
                            : t("settings.showPassword", {
                                defaultValue: "Show password",
                              })
                        }
                      >
                        {isFullVisible ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {password.newPass.length > 0 &&
              password.confirm.length > 0 &&
              password.newPass !== password.confirm && (
                <p className="m-0 mt-3 text-[11px] font-medium text-rose-600 dark:text-rose-400">
                  {t("settings.passwordsDoNotMatch")}
                </p>
              )}

            <div className="mt-6 flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => void handleUpdatePassword()}
                disabled={saving || !canUpdatePassword}
                className="cursor-pointer rounded-xl border-none bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? t("settings.updating") : t("settings.updatePassword")}
              </button>
            </div>

            <div className="mt-8 border-t border-slate-100 pt-6 dark:border-slate-800">
              <h3 className="m-0 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-100">
                <Globe className="h-4 w-4 text-emerald-600" />
                {t("settings.loginHistory", {
                  defaultValue: "Recent login activity",
                })}
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {t("settings.loginHistoryDesc", {
                  defaultValue: "Recent sign-ins on this account.",
                })}
              </p>

              {historyLoading ? (
                <div className="mt-4 space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="animate-pulse rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50"
                    >
                      <div className="h-3.5 w-40 rounded bg-slate-200 dark:bg-slate-700" />
                      <div className="mt-2 h-3 w-56 rounded bg-slate-200 dark:bg-slate-700" />
                    </div>
                  ))}
                </div>
              ) : loginHistory.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-slate-200 py-8 text-center dark:border-slate-700">
                  <Monitor className="mx-auto mb-2 h-8 w-8 text-slate-300 dark:text-slate-600" />
                  <p className="m-0 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t("settings.noLoginHistory", {
                      defaultValue: "No login history yet.",
                    })}
                  </p>
                </div>
              ) : (
                <ul className="mt-4 space-y-4">
                  {groupedLoginHistory.map((group) => {
                    const isExpanded = expandedDevices.has(group.key);
                    const hasMore = group.entries.length > MAX_PER_DEVICE;
                    const visibleEntries = isExpanded
                      ? group.entries
                      : group.entries.slice(0, MAX_PER_DEVICE);
                    const showHeader = group.entries.length > 1;

                    return (
                      <li key={group.key} className="space-y-2">
                        {showHeader && (
                          <div className="flex items-center justify-between gap-3 px-1">
                            <div className="flex items-center gap-2">
                              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                {group.kind === "mobile" ? (
                                  <Smartphone className="h-3.5 w-3.5" />
                                ) : group.kind === "tablet" ? (
                                  <Tablet className="h-3.5 w-3.5" />
                                ) : group.kind === "api" ? (
                                  <Globe className="h-3.5 w-3.5" />
                                ) : (
                                  <Monitor className="h-3.5 w-3.5" />
                                )}
                              </span>
                              <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                                {group.label}
                              </span>
                            </div>
                            {hasMore ? (
                              <button
                                type="button"
                                onClick={() => toggleDeviceExpanded(group.key)}
                                aria-expanded={isExpanded}
                                className="cursor-pointer rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600 transition hover:bg-emerald-100 hover:text-emerald-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-emerald-900/40 dark:hover:text-emerald-300"
                              >
                                {isExpanded
                                  ? "Show less"
                                  : `${group.total} sign-ins · Show all`}
                              </button>
                            ) : (
                              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                {group.total} sign-ins
                              </span>
                            )}
                          </div>
                        )}

                        {visibleEntries.map((row) => {
                          const isSuccess = row.success;
                          return (
                            <div
                              key={row.id}
                              className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm transition hover:border-emerald-200 dark:border-slate-700 dark:bg-[#1E293B] dark:hover:border-emerald-800"
                            >
                              <div className="flex min-w-0 items-start gap-3">
                                <div
                                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                                    isSuccess
                                      ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
                                      : "bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400"
                                  }`}
                                >
                                  {group.kind === "mobile" ? (
                                    <Smartphone className="h-4 w-4" />
                                  ) : group.kind === "tablet" ? (
                                    <Tablet className="h-4 w-4" />
                                  ) : group.kind === "api" ? (
                                    <Globe className="h-4 w-4" />
                                  ) : (
                                    <Monitor className="h-4 w-4" />
                                  )}
                                </div>
                                <div className="min-w-0 space-y-0.5">
                                  <p className="m-0 truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                                    {group.label}
                                  </p>
                                  <p className="m-0 truncate text-[11px] text-slate-500 dark:text-slate-400">
                                    {formatLoginTime(
                                      row.createdAt,
                                      i18n.language,
                                    )}
                                  </p>
                                </div>
                              </div>
                              <span
                                className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                                  isSuccess
                                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                                    : "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300"
                                }`}
                              >
                                {isSuccess ? "Success" : "Failed"}
                              </span>
                            </div>
                          );
                        })}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {previewOpen && avatarSrc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onClick={() => setPreviewOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              className="relative max-h-[85vh] max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="absolute right-3 top-3 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-none bg-black/50 text-white hover:bg-black/70"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={avatarSrc}
                alt={form.fullName || "Profile"}
                className="max-h-[85vh] w-full object-contain"
              />
              <div className="border-t border-slate-100 px-4 py-3 dark:border-slate-800">
                <p className="m-0 text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {form.fullName || user?.name || "Owner"}
                </p>
                <p className="m-0 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {form.email}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
