export function resolveAvatarUrl(
  avatar: string | null | undefined,
): string | null {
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
