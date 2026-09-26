export type PasswordFieldKey = "current" | "newPass" | "confirm";

export function getPasswordRules(password: string) {
  return {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
  };
}

export function isPasswordStrong(password: string): boolean {
  const r = getPasswordRules(password);
  return r.minLength && r.hasUpper && r.hasLower && r.hasNumber;
}
