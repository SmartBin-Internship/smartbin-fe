import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { binService } from "../../../../services/bin.service";
import type { BinCard } from "../../../../types/bin";
import {
  getAutoRefresh,
  getRefreshIntervalMinutes,
} from "../../../../utils/ownerPrefs";
import { useUser } from "../../../../contexts/UserContext";

export const useDashboardBins = () => {
  const { t } = useTranslation();
  const { user } = useUser();
  const [bins, setBins] = useState<BinCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshError, setRefreshError] = useState("");
  const requestIdRef = useRef(0);
  const inFlightRef = useRef(false);
  const pendingRefreshRef = useRef(false);

  const load = useCallback(
    async (silent = false) => {
      if (silent && inFlightRef.current) {
        pendingRefreshRef.current = true;
        return;
      }

      const myId = ++requestIdRef.current;
      inFlightRef.current = true;
      if (silent) pendingRefreshRef.current = false;

      const controller = new AbortController();
      const timeoutMs = silent ? 20_000 : 30_000;
      const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

      try {
        if (!silent) {
          setLoading(true);
          setError("");
          setRefreshError("");
        }

        const cards = await Promise.race([
          binService.getCards(),
          new Promise<never>((_, reject) => {
            const onAbort = () =>
              reject(new Error("Dashboard refresh timeout"));
            controller.signal.addEventListener("abort", onAbort, {
              once: true,
            });
          }),
        ]);

        if (myId !== requestIdRef.current) return;

        setBins(cards);
        setRefreshError("");
        if (!silent) setError("");
      } catch (err: unknown) {
        if (myId !== requestIdRef.current) return;

        if (silent) {
          setRefreshError(
            t("dashboard.refreshStale", {
              defaultValue: "Live update failed. Showing last successful data.",
            }),
          );
        } else {
          setBins([]);
          setError(
            err instanceof Error ? err.message : t("dashboard.loadError"),
          );
        }
      } finally {
        window.clearTimeout(timeoutId);
        if (myId === requestIdRef.current) {
          inFlightRef.current = false;
          setLoading(false);
          if (pendingRefreshRef.current) {
            pendingRefreshRef.current = false;
            void load(true);
          }
        }
      }
    },
    [t],
  );

  useEffect(() => {
    void load(false);
  }, [load]);

  useEffect(() => {
    let timer: number | undefined;

    const schedule = () => {
      if (timer != null) window.clearInterval(timer);
      timer = undefined;
      if (!getAutoRefresh(user?.id)) return;
      const ms = getRefreshIntervalMinutes(user?.id) * 60 * 1000;
      timer = window.setInterval(() => void load(true), ms);
    };

    schedule();

    const onPrefs = () => schedule();
    window.addEventListener("owner-prefs-updated", onPrefs);

    const onStorage = (e: StorageEvent) => {
      if (!e.key) return;
      if (
        e.key.startsWith("autoRefresh") ||
        e.key.startsWith("refreshInterval") ||
        e.key.startsWith("notificationPrefs")
      ) {
        schedule();
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      if (timer != null) window.clearInterval(timer);
      window.removeEventListener("owner-prefs-updated", onPrefs);
      window.removeEventListener("storage", onStorage);
    };
  }, [load, user?.id]);

  useEffect(() => {
    const onBinUpdated = () => {
      void load(true);
    };
    window.addEventListener("bin-updated", onBinUpdated);
    return () => window.removeEventListener("bin-updated", onBinUpdated);
  }, [load]);

  return { bins, loading, error, refreshError, load };
};
