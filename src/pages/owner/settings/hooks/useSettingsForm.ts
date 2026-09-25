import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useUser } from "../../../../contexts/UserContext";
import { userService } from "../../../../services/user.service";
import {
  getNotificationPrefs,
  setNotificationPrefs,
  getAutoRefresh,
  setAutoRefresh as saveAutoRefresh,
  getRefreshIntervalMinutes,
  setRefreshIntervalMinutes,
  type NotificationPrefs,
} from "../../../../utils/ownerPrefs";
import { resolveAvatarUrl } from "../utils/resolveAvatarUrl";
import { getErrorMessage } from "../utils/getErrorMessage";

export type Message = {
  type: "success" | "error";
  text: string;
} | null;

export const useSettingsForm = () => {
  const { t } = useTranslation();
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

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  const [removingAvatar, setRemovingAvatar] = useState(false);

  useEffect(() => {
    setNotifications(getNotificationPrefs(user?.id));
    setAutoRefreshState(getAutoRefresh(user?.id));
    setRefreshIntervalState(String(getRefreshIntervalMinutes(user?.id)));
  }, [user?.id]);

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

  const isDirty =
    form.fullName !== baselineForm.fullName ||
    form.phone !== baselineForm.phone ||
    form.avatar !== baselineForm.avatar ||
    pendingFile !== null;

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

  const handleCloseAvatarUrlInput = () => {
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

  const handleRemoveAvatar = async () => {
    const confirmed = window.confirm(
      t("settings.confirmRemoveAvatar", {
        defaultValue:
          "Remove your profile photo? Your initials will be shown instead.",
      }),
    );
    if (!confirmed) return;

    if (localPreview) URL.revokeObjectURL(localPreview);
    setLocalPreview(null);
    setPendingFile(null);
    setShowAvatarUrlInput(false);
    setAvatarUrlDraft("");

    setRemovingAvatar(true);
    setMessage(null);
    try {
      await userService.updateProfile({ avatar_url: null });
      updateUser({ avatar_url: null });
      setForm((prev) => ({ ...prev, avatar: "" }));
      await refreshProfile();
      setMessage({
        type: "success",
        text: t("settings.avatarRemoved", {
          defaultValue: "Profile photo removed.",
        }),
      });
    } catch (err: unknown) {
      setMessage({
        type: "error",
        text: getErrorMessage(
          err,
          t("settings.avatarRemoveError", {
            defaultValue: "Failed to remove profile photo.",
          }),
        ),
      });
      await refreshProfile();
    } finally {
      setRemovingAvatar(false);
    }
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

  const avatarSrc = localPreview || resolveAvatarUrl(form.avatar);

  return {
    user,
    fileInputRef,
    form,
    setForm,
    baselineForm,
    isDirty,
    showAvatarUrlInput,
    setShowAvatarUrlInput,
    avatarUrlDraft,
    setAvatarUrlDraft,
    pendingFile,
    localPreview,
    previewOpen,
    setPreviewOpen,
    notifications,
    autoRefresh,
    refreshInterval,
    saving,
    message,
    setMessage,
    removingAvatar,
    avatarSrc,
    toggleNotification,
    toggleAutoRefresh,
    onRefreshIntervalChange,
    handleOpenAvatarUrlInput,
    handleConfirmAvatarUrl,
    handleCloseAvatarUrlInput,
    handlePickFile,
    handleFileChange,
    resetForm,
    handleRemoveAvatar,
    handleSaveProfile,
  };
};
