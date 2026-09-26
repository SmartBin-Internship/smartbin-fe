import { useState } from "react";
import { useTranslation } from "react-i18next";
import { authService } from "../../../../services/auth.service";
import { userService } from "../../../../services/user.service";
import {
  getPasswordRules,
  isPasswordStrong,
  type PasswordFieldKey,
} from "../utils/passwordRules";
import { getErrorMessage } from "../utils/getErrorMessage";

interface UsePasswordFormArgs {
  setMessage: (
    message: { type: "success" | "error"; text: string } | null,
  ) => void;
}

export const usePasswordForm = ({ setMessage }: UsePasswordFormArgs) => {
  const { t } = useTranslation();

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

  return {
    password,
    showPassword,
    saving,
    passwordRules,
    canUpdatePassword,
    toggleShowPassword,
    handlePasswordChange,
    handleUpdatePassword,
  };
};
