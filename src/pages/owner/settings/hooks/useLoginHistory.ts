import React, { useEffect, useState } from "react";
import { userService } from "../../../../services/user.service";
import type { LoginHistoryItem } from "../../../../types/user";
import { parseDevice, type DeviceKind } from "../utils/parseDevice";

const MAX_PER_DEVICE = 3;

export type GroupedLogin = {
  key: string;
  label: string;
  kind: DeviceKind;
  latestAt: string;
  entries: LoginHistoryItem[];
  total: number;
};

export const useLoginHistory = () => {
  const [loginHistory, setLoginHistory] = useState<LoginHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [expandedDevices, setExpandedDevices] = useState<Set<string>>(
    () => new Set(),
  );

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

  return {
    loginHistory,
    historyLoading,
    expandedDevices,
    groupedLoginHistory,
    toggleDeviceExpanded,
    MAX_PER_DEVICE,
  };
};
