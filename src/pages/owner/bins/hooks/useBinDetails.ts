import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { sensorReadingService } from "../../../../services/sensor-reading.service";
import type { SensorReading } from "../../../../services/sensor-reading.service";
import { binService, toBinCard } from "../../../../services/bin.service";
import { alertService } from "../../../../services/alert.service";
import { maintenanceService } from "../../../../services/maintenance.service";
import type { SmartBin, BinCard } from "../../../../types/bin";
import { type HistoryItem } from "../utils/detailsStatusConfig";

export const useBinDetails = (id: string | undefined) => {
  const { t } = useTranslation();

  const [raw, setRaw] = useState<SmartBin | null>(null);
  const [bin, setBin] = useState<BinCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [readings, setReadings] = useState<SensorReading[]>([]);
  const [readingsLoading, setReadingsLoading] = useState(false);
  const [readingsError, setReadingsError] = useState("");
  const readingsRequestIdRef = useRef(0);
  const binRequestIdRef = useRef(0);
  const historyRequestIdRef = useRef(0);
  const debounceTimerRef = useRef<number | null>(null);

  const loadBin = useCallback(
    async (signal?: AbortSignal, silent = false) => {
      if (!id) return;
      const requestId = ++binRequestIdRef.current;
      try {
        if (!silent) {
          setLoading(true);
          setError("");
        }
        const data = await binService.getById(id, signal);
        if (requestId !== binRequestIdRef.current) return;
        setRaw(data);
        setBin(toBinCard(data));
        setError("");
        setLoading(false);
      } catch (err: any) {
        if (err?.name === "CanceledError" || err?.code === "ERR_CANCELED") {
          return;
        }
        if (requestId !== binRequestIdRef.current) return;
        if (!silent) {
          setError(err.message || t("binDetails.binNotFound"));
          setRaw(null);
          setBin(null);
        }
        setLoading(false);
      }
    },
    [id, t],
  );

  const loadHistory = useCallback(async () => {
    if (!id) return;
    const requestId = ++historyRequestIdRef.current;
    setHistoryLoading(true);
    setHistoryError("");
    try {
      const [alertsResult, requestsResult] = await Promise.allSettled([
        alertService.findByBin(id, 20),
        maintenanceService.getByBin(id, 20),
      ]);
      if (requestId !== historyRequestIdRef.current) return;

      const alertsFailed = alertsResult.status === "rejected";
      const maintFailed = requestsResult.status === "rejected";
      const alerts =
        alertsResult.status === "fulfilled" ? alertsResult.value : [];
      const requests =
        requestsResult.status === "fulfilled" ? requestsResult.value : [];

      if (alertsFailed && maintFailed) {
        setHistory([]);
        setHistoryError(
          t("binDetails.historyLoadFailed", {
            defaultValue: "Could not load alert & maintenance history.",
          }),
        );
        return;
      }

      if (alertsFailed || maintFailed) {
        setHistoryError(
          t("binDetails.historyPartialFailed", {
            defaultValue: alertsFailed
              ? "Alerts could not be loaded. Maintenance history is shown."
              : "Maintenance could not be loaded. Alert history is shown.",
          }),
        );
      } else {
        setHistoryError("");
      }

      const alertItems: HistoryItem[] = alerts.map((a) => {
        const isOpen = !a.isResolved;
        return {
          id: `alert-${a.id}`,
          kind: "alert" as const,
          title: a.type.replace(/_/g, " "),
          detail: a.message,
          statusLabel: isOpen
            ? t("common.active", { defaultValue: "Active" })
            : t("common.resolved", { defaultValue: "Resolved" }),
          statusTone: isOpen ? "rose" : "slate",
          at: a.triggeredAt,
        };
      });

      const maintItems: HistoryItem[] = requests.map((r) => {
        const tone =
          r.status === "completed"
            ? "emerald"
            : r.status === "in_progress"
              ? "amber"
              : "blue";
        const statusLabel =
          r.status === "completed"
            ? t("maintenance.status.completed", { defaultValue: "Completed" })
            : r.status === "in_progress"
              ? t("maintenance.status.inProgress", {
                  defaultValue: "In progress",
                })
              : t("maintenance.status.pending", { defaultValue: "Pending" });
        return {
          id: `maint-${r.id}`,
          kind: "maintenance" as const,
          title: t("binDetails.maintenanceRequest", {
            defaultValue: "Maintenance request",
          }),
          detail: [
            r.issueType,
            r.description?.trim() || null,
            (
              r as { resolutionNotes?: string | null }
            ).resolutionNotes?.trim() || null,
          ]
            .filter(Boolean)
            .join(" · "),
          statusLabel,
          statusTone: tone,
          at: r.updatedAt || r.createdAt,
        };
      });

      const merged = [...alertItems, ...maintItems].sort(
        (a, b) => new Date(b.at).getTime() - new Date(a.at).getTime(),
      );
      setHistory(merged.slice(0, 20));
    } catch {
      if (requestId !== historyRequestIdRef.current) return;
      setHistory([]);
      setHistoryError(
        t("binDetails.historyLoadFailed", {
          defaultValue: "Could not load alert & maintenance history.",
        }),
      );
    } finally {
      if (requestId === historyRequestIdRef.current) {
        setHistoryLoading(false);
      }
    }
  }, [id, t]);

  const loadReadings = useCallback(async () => {
    if (!id) return;
    const requestId = ++readingsRequestIdRef.current;
    setReadingsLoading(true);
    setReadingsError("");
    try {
      const data = await sensorReadingService.findByBin(id, 50);
      if (requestId !== readingsRequestIdRef.current) return;
      const sorted = [...data].sort(
        (a, b) =>
          new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime(),
      );
      setReadings(sorted);
      setReadingsError("");
    } catch {
      if (requestId !== readingsRequestIdRef.current) return;
      setReadingsError(
        t("binDetails.readingsLoadFailed", {
          defaultValue: "Could not load sensor readings.",
        }),
      );
    } finally {
      if (requestId === readingsRequestIdRef.current) {
        setReadingsLoading(false);
      }
    }
  }, [id, t]);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    void loadBin(controller.signal, false);
    void loadHistory();
    void loadReadings();
    return () => controller.abort();
  }, [id, loadBin, loadHistory, loadReadings]);

  useEffect(() => {
    if (!id) return;

    const onBinUpdated = (e: Event) => {
      const detail = (e as CustomEvent<{ binId?: string }>).detail;
      if (detail?.binId && detail.binId !== id) return;

      if (debounceTimerRef.current != null) {
        window.clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = window.setTimeout(() => {
        debounceTimerRef.current = null;
        void loadBin(undefined, true);
        void loadHistory();
        void loadReadings();
      }, 400);
    };

    window.addEventListener("bin-updated", onBinUpdated);
    return () => {
      window.removeEventListener("bin-updated", onBinUpdated);
      if (debounceTimerRef.current != null) {
        window.clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };
  }, [id, loadBin, loadHistory, loadReadings]);

  useEffect(() => {
    let timer: number | null = null;
    const onAlertsUpdated = () => {
      if (timer != null) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        timer = null;
        void loadHistory();
      }, 400);
    };
    window.addEventListener("alerts-updated", onAlertsUpdated);
    return () => {
      window.removeEventListener("alerts-updated", onAlertsUpdated);
      if (timer != null) window.clearTimeout(timer);
    };
  }, [loadHistory]);

  return {
    raw,
    bin,
    loading,
    error,
    history,
    historyLoading,
    historyError,
    readings,
    readingsLoading,
    readingsError,
    loadHistory,
    loadReadings,
  };
};
