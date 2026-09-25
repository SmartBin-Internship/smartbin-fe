export type DeviceKind = "mobile" | "tablet" | "desktop" | "api" | "unknown";

export function parseDevice(ua?: string | null): {
  label: string;
  kind: DeviceKind;
} {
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
