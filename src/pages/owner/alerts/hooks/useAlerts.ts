import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { alertService } from "../../../../services/alert.service";
import type { Alert } from "../../../../types/alert";
import { useUser } from "../../../../contexts/UserContext";
import {
  dismissedKey,
  loadIdSet,
  saveIdSet,
  seenKey,
} from "../utils/alertsHelpers";

export const useAlerts = () => {
  const { t } = useTranslation();
  const { user } = useUser();
  const requestIdRef = useRef(0);
  const debounceTimerRef = useRef<number | null>(null);
  const inFlightRef = useRef(false);
  const pendingRefreshRef = useRef(false);

  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [dismissed, setDismissed] = useState<Set<string>>(() =>
    loadIdSet(dismissedKey(user?.id)),
  );
  const [seen, setSeen] = useState<Set<string>>(() =>
    loadIdSet(seenKey(user?.id)),
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  useEffect(() => {
    setDismissed(loadIdSet(dismissedKey(user?.id)));
    setSeen(loadIdSet(seenKey(user?.id)));
  }, [user?.id]);

  useEffect(() => {
    const onSeen = () => setSeen(loadIdSet(seenKey(user?.id)));
    window.addEventListener("alerts-seen-updated", onSeen);
    return () => window.removeEventListener("alerts-seen-updated", onSeen);
  }, [user?.id]);

  const markSeen = useCallback(
    (alertId: string) => {
      setSeen((prev) => {
        if (prev.has(alertId)) return prev;
        const next = new Set(prev);
        next.add(alertId);
        saveIdSet(seenKey(user?.id), next);
        return next;
      });
      window.dispatchEvent(new Event("alerts-seen-updated"));
    },
    [user?.id],
  );

  const fetchAlerts = useCallback(
    async (silent = false) => {
      // Already loading — mark dirty and exit (one trailing refresh after current finishes)
      if (inFlightRef.current) {
        pendingRefreshRef.current = true;
        return;
      }

      inFlightRef.current = true;
      pendingRefreshRef.current = false;
      const requestId = ++requestIdRef.current;
      try {
        if (!silent) {
          setLoading(true);
          setError(null);
        }
        const data = await alertService.getAll();
        if (requestId !== requestIdRef.current) return;
        setAlerts(data);
        setError(null);
        setLoading(false);
      } catch (err: unknown) {
        if (requestId !== requestIdRef.current) return;
        console.error(err);
        const message =
          err &&
          typeof err === "object" &&
          "response" in err &&
          (err as { response?: { data?: { message?: string } } }).response?.data
            ?.message;
        if (!silent) {
          setError(
            (typeof message === "string" && message) ||
              t("alerts.loadFailed", {
                defaultValue: "Failed to load alerts",
              }),
          );
        }
        setLoading(false);
      } finally {
        inFlightRef.current = false;
        // Events arrived while we were fetching → one more silent pass
        if (pendingRefreshRef.current) {
          pendingRefreshRef.current = false;
          void fetchAlerts(true);
        }
      }
    },
    [t],
  );

  useEffect(() => {
    void fetchAlerts(false);
  }, [fetchAlerts]);

  // Debounce live refreshes so bursts of alert:created/updated become one fetch
  useEffect(() => {
    const onAlertsUpdated = () => {
      if (debounceTimerRef.current != null) {
        window.clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = window.setTimeout(() => {
        debounceTimerRef.current = null;
        void fetchAlerts(true);
      }, 400);
    };

    window.addEventListener("alerts-updated", onAlertsUpdated);
    return () => {
      window.removeEventListener("alerts-updated", onAlertsUpdated);
      if (debounceTimerRef.current != null) {
        window.clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };
  }, [fetchAlerts]);

  const handleClear = async (alert: Alert) => {
    if (alert.isResolved) {
      setDismissed((prev) => {
        const next = new Set(prev);
        next.add(alert.id);
        saveIdSet(dismissedKey(user?.id), next);
        return next;
      });
      markSeen(alert.id);
      return;
    }

    const confirmed = window.confirm(
      t("alerts.confirmResolve", {
        defaultValue:
          "Clear this alert? It will be removed from your unread list and notifications.",
      }),
    );
    if (!confirmed) return;

    try {
      setResolvingId(alert.id);
      await alertService.resolve(alert.id);
      setAlerts((prev) =>
        prev.map((a) =>
          a.id === alert.id
            ? { ...a, isResolved: true, resolvedAt: new Date().toISOString() }
            : a,
        ),
      );
      setDismissed((prev) => {
        const next = new Set(prev);
        next.add(alert.id);
        saveIdSet(dismissedKey(user?.id), next);
        return next;
      });
      markSeen(alert.id);
      window.dispatchEvent(new Event("alerts-updated"));
    } catch (err) {
      console.error("Failed to clear alert", err);
      await fetchAlerts();
    } finally {
      setResolvingId(null);
    }
  };

  return {
    alerts,
    dismissed,
    seen,
    loading,
    error,
    resolvingId,
    markSeen,
    handleClear,
  };
};
