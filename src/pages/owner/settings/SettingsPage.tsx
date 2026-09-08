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
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { useUser } from "../../../contexts/UserContext";
import { authService } from "../../../services/auth.service";
import { userService } from "../../../services/user.service";
import {
  getNotificationPrefs,
  setNotificationPrefs,
  getAutoRefresh,
  setAutoRefresh as saveAutoRefresh,
  getRefreshIntervalMinutes,
  setRefreshIntervalMinutes,
  type NotificationPrefs,
} from "../../../utils/ownerPrefs";

export const SettingsPage: React.FC = () => {
  const { t } = useTranslation();
  const { user, updateUser } = useUser();
  const userId = user?.id ?? null;

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    role: "Owner",
    avatar: "",
  });

  const [showAvatarUrlInput, setShowAvatarUrlInput] = useState(false);
  const [avatarUrlDraft, setAvatarUrlDraft] = useState("");

  const [notifications, setNotifications] = useState<NotificationPrefs>(() =>
    getNotificationPrefs(userId),
  );

  const [autoRefresh, setAutoRefreshState] = useState(() =>
    getAutoRefresh(userId),
  );

  const [refreshInterval, setRefreshIntervalState] = useState(() =>
    String(getRefreshIntervalMinutes(userId)),
  );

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

  useEffect(() => {
    setNotifications(getNotificationPrefs(user?.id));
    setAutoRefreshState(getAutoRefresh(user?.id));
    setRefreshIntervalState(String(getRefreshIntervalMinutes(user?.id)));
  }, [user?.id]);

  const toggleShowPassword = (field: keyof typeof showPassword) => {
    setShowPassword((prev) => ({ ...prev, [field]: !prev[field] }));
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

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const baselineForm = {
    fullName: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    role: user?.role || "Owner",
    avatar: user?.avatar_url || "",
  };

  const isDirty =
    form.fullName !== baselineForm.fullName ||
    form.phone !== baselineForm.phone ||
    form.avatar !== baselineForm.avatar;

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
    setForm((prev) => ({ ...prev, avatar: avatarUrlDraft.trim() }));
    setShowAvatarUrlInput(false);
  };

  const resetForm = () => {
    setForm(baselineForm);
    setShowAvatarUrlInput(false);
    setAvatarUrlDraft("");
    setMessage(null);
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const payload: {
        name: string;
        phone?: string | null;
        avatar_url?: string | null;
      } = { name: form.fullName };

      payload.phone = form.phone.trim() ? form.phone.trim() : null;
      payload.avatar_url = form.avatar.trim() ? form.avatar.trim() : null;

      const updatedUser = await userService.updateProfile(payload);
      updateUser(updatedUser);
      setMessage({ type: "success", text: t("settings.profileSuccess") });
    } catch (err: any) {
      setMessage({
        type: "error",
        text: err.message || t("settings.profileError"),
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

    if (password.newPass.length < 8) {
      setMessage({ type: "error", text: t("settings.passwordMinLength") });
      return;
    }

    setSaving(true);
    try {
      await userService.changePassword(password.current, password.newPass);
      setMessage({ type: "success", text: t("settings.passwordChanged") });

      setTimeout(() => {
        authService.logout();
        window.location.href = "/#/login";
      }, 1500);
    } catch (err: any) {
      setMessage({
        type: "error",
        text: err.message || t("settings.profileError"),
      });
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800/80 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition";

  const disabledInputClass =
    "w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/40 px-3.5 py-2.5 text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed select-none";

  /** Preference row — readable in light + dark */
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

      {/* Personal Profile */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-[#1E293B]"
      >
        <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-700">
          <div>
            <h2 className="m-0 text-sm font-bold text-slate-800 dark:text-slate-100">
              {t("settings.profileTitle")}
            </h2>
            <p className="m-0 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {t("settings.profileSubtitle")}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          <div className="flex shrink-0 flex-col items-center gap-3 lg:w-48">
            <div className="relative group">
              <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-slate-200 text-slate-500 shadow-inner ring-4 ring-slate-100 dark:bg-slate-700 dark:ring-slate-800">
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
                type="button"
                onClick={handleOpenAvatarUrlInput}
                className="absolute bottom-0 right-0 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-emerald-600 text-white shadow-md transition hover:scale-105 hover:bg-emerald-700 dark:border-[#1E293B]"
                title={t("settings.clickCameraUrl")}
              >
                <Camera className="h-4 w-4" />
              </button>
            </div>

            {showAvatarUrlInput ? (
              <div className="w-full space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-600 dark:bg-slate-800/60">
                <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 dark:border-slate-600 dark:bg-slate-800">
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
                    placeholder="https://..."
                    className="w-full bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400 dark:text-slate-200"
                  />
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={handleConfirmAvatarUrl}
                    className="flex-1 cursor-pointer rounded-lg border-none bg-emerald-600 px-2 py-1.5 text-[11px] font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.98]"
                  >
                    {t("settings.useThisUrl")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAvatarUrlInput(false)}
                    className="flex-1 cursor-pointer rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-300"
                  >
                    {t("common.cancel")}
                  </button>
                </div>
              </div>
            ) : (
              <p className="m-0 text-center text-[11px] text-slate-400">
                {t("settings.clickCameraUrl")}
              </p>
            )}
          </div>

          <div className="grid flex-1 grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t("settings.fullName")}
              </label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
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
        </div>

        <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-700">
          <button
            type="button"
            onClick={resetForm}
            disabled={saving || !isDirty}
            className="cursor-pointer rounded-xl border border-slate-200 bg-transparent px-5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {t("common.cancel")}
          </button>
          <button
            type="button"
            onClick={handleSaveProfile}
            disabled={saving}
            className="flex cursor-pointer items-center gap-1.5 rounded-xl border-none bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? t("settings.saving") : t("settings.saveChanges")}
          </button>
        </div>
      </motion.div>

      {/* Notifications & Dashboard Preferences */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-[#1E293B]"
        >
          <div>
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
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-[#1E293B]"
        >
          <div>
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
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 outline-none transition focus:border-emerald-600 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="1">
                      {t("settings.interval1", { defaultValue: "1 minute" })}
                    </option>
                    <option value="5">
                      {t("settings.interval5", { defaultValue: "5 minutes" })}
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
          </div>
        </motion.div>
      </div>

      {/* Security */}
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

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {(["current", "newPass", "confirm"] as const).map((field) => (
            <div key={field}>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {field === "current"
                  ? t("settings.currentPassword")
                  : field === "newPass"
                    ? t("settings.newPassword")
                    : t("settings.confirmPassword")}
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
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer border-none bg-transparent p-0 text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200"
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

        <div className="mt-6 flex justify-end border-t border-slate-100 pt-4 dark:border-slate-700">
          <button
            type="button"
            onClick={handleUpdatePassword}
            disabled={saving}
            className="cursor-pointer rounded-xl border-none bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? t("settings.updating") : t("settings.updatePassword")}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
