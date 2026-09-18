export type NotificationPrefs = {
  binFull: boolean;
  deviceOffline: boolean;
  lowBattery: boolean;
};

export const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = {
  binFull: true,
  deviceOffline: true,
  lowBattery: true,
};

const LEGACY_NOTIF_KEY = "notificationPrefs";
const LEGACY_AUTO_KEY = "autoRefresh";
const LEGACY_INTERVAL_KEY = "refreshInterval";
const LEGACY_MIGRATED_FLAG = "ownerPrefs_legacyMigratedTo";

function notifKey(userId?: string | null) {
  return userId ? `notificationPrefs_${userId}` : LEGACY_NOTIF_KEY;
}
function autoKey(userId?: string | null) {
  return userId ? `autoRefresh_${userId}` : LEGACY_AUTO_KEY;
}
function intervalKey(userId?: string | null) {
  return userId ? `refreshInterval_${userId}` : LEGACY_INTERVAL_KEY;
}

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore
  }
}

function safeRemove(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

function migrateLegacy(userId: string) {
  try {
    const alreadyFor = safeGet(LEGACY_MIGRATED_FLAG);
    if (alreadyFor) return;

    const legN = safeGet(LEGACY_NOTIF_KEY);
    const legA = safeGet(LEGACY_AUTO_KEY);
    const legI = safeGet(LEGACY_INTERVAL_KEY);

    const hasLegacy = legN != null || legA != null || legI != null;
    if (!hasLegacy) {
      safeSet(LEGACY_MIGRATED_FLAG, userId);
      return;
    }

    if (legN && !safeGet(notifKey(userId))) {
      safeSet(notifKey(userId), legN);
    }
    if (legA && !safeGet(autoKey(userId))) {
      safeSet(autoKey(userId), legA);
    }
    if (legI && !safeGet(intervalKey(userId))) {
      safeSet(intervalKey(userId), legI);
    }

    safeRemove(LEGACY_NOTIF_KEY);
    safeRemove(LEGACY_AUTO_KEY);
    safeRemove(LEGACY_INTERVAL_KEY);
    safeSet(LEGACY_MIGRATED_FLAG, userId);
  } catch {
    // ignore
  }
}

export function getNotificationPrefs(
  userId?: string | null,
): NotificationPrefs {
  try {
    if (userId) migrateLegacy(userId);
    const raw = safeGet(notifKey(userId));
    if (!raw) return { ...DEFAULT_NOTIFICATION_PREFS };
    const parsed = JSON.parse(raw) as Partial<NotificationPrefs>;
    return {
      binFull: parsed.binFull ?? true,
      deviceOffline: parsed.deviceOffline ?? true,
      lowBattery: parsed.lowBattery ?? true,
    };
  } catch {
    return { ...DEFAULT_NOTIFICATION_PREFS };
  }
}

export function setNotificationPrefs(
  prefs: NotificationPrefs,
  userId?: string | null,
) {
  safeSet(notifKey(userId), JSON.stringify(prefs));
  try {
    window.dispatchEvent(new Event("owner-prefs-updated"));
  } catch {
    // ignore
  }
}

export function getAutoRefresh(userId?: string | null): boolean {
  try {
    if (userId) migrateLegacy(userId);
    const saved = safeGet(autoKey(userId));
    return saved !== null ? saved === "true" : true;
  } catch {
    return true;
  }
}

export function setAutoRefresh(value: boolean, userId?: string | null) {
  safeSet(autoKey(userId), String(value));
  try {
    window.dispatchEvent(new Event("owner-prefs-updated"));
  } catch {
    // ignore
  }
}

export function getRefreshIntervalMinutes(userId?: string | null): number {
  try {
    if (userId) migrateLegacy(userId);
    const saved = safeGet(intervalKey(userId));
    const n = saved ? Number(saved) : 5;
    return n === 1 || n === 5 || n === 15 ? n : 5;
  } catch {
    return 5;
  }
}

export function setRefreshIntervalMinutes(
  minutes: number,
  userId?: string | null,
) {
  safeSet(intervalKey(userId), String(minutes));
  try {
    window.dispatchEvent(new Event("owner-prefs-updated"));
  } catch {
    // ignore
  }
}

export function isAlertTypeEnabled(
  type: string,
  prefs: NotificationPrefs = getNotificationPrefs(),
): boolean {
  if (type === "bin_collected") return true;
  if (type === "bin_full") return prefs.binFull;
  if (type === "bin_offline") return prefs.deviceOffline;
  if (type === "battery_low") return prefs.lowBattery;
  return true;
}

export function extractQuotedBinName(message: string): string | null {
  const m = message.match(/bin\s+"([^"]+)"/i) || message.match(/"([^"]+)"/);
  return m?.[1]?.trim() || null;
}

export function cleanAlertMessage(
  message: string,
  binName?: string | null,
): string {
  const displayName = binName?.trim() || null;
  if (!displayName) return message.trim();

  const escaped = displayName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  let text = message.trim();
  text = text
    .replace(new RegExp(`Bin\\s+"${escaped}"\\s+is\\s+`, "i"), "")
    .replace(new RegExp(`bin\\s+"${escaped}"`, "gi"), "this bin")
    .replace(new RegExp(`"${escaped}"`, "g"), "")
    .replace(/^Your maintenance request for this bin\s+/i, "Maintenance: ")
    .replace(/^Your maintenance request for\s+/i, "Maintenance: ")
    .replace(/^[-—–:\s]+/, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  if (!text) return message.trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}
