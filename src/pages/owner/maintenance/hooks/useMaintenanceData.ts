import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { maintenanceService } from "../../../../services/maintenance.service";
import { binService } from "../../../../services/bin.service";
import type { BinCard } from "../../../../types/bin";
import type {
  MaintenanceIssueType,
  MaintenanceRequest,
} from "../../../../types/maintenance";

export const useMaintenanceData = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const autoOpenedForBin = useRef<string | null>(null);
  const requestIdRef = useRef(0);
  const debounceTimerRef = useRef<number | null>(null);
  const inFlightRef = useRef(false);
  const pendingRefreshRef = useRef(false);
  // Which mode the currently running request is in. Foreground requests
  // own the loading/error state; a silent request cannot override them.
  const inFlightSilentRef = useRef(false);

  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [bins, setBins] = useState<BinCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [binsError, setBinsError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccessfully, setSubmittedSuccessfully] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState(false);
  const [form, setForm] = useState({
    binId: "",
    issueType: "battery" as MaintenanceIssueType,
    description: "",
  });

  const [detail, setDetail] = useState<MaintenanceRequest | null>(null);

  const clearBinIdParam = useCallback(() => {
    if (!searchParams.has("binId")) return;
    const next = new URLSearchParams(searchParams);
    next.delete("binId");
    setSearchParams(next, { replace: true });
    autoOpenedForBin.current = null;
  }, [searchParams, setSearchParams]);

  const closeModal = useCallback(() => {
    if (submitting) return;
    setModalOpen(false);
    clearBinIdParam();
  }, [submitting, clearBinIdParam]);

  /**
   * Fetch requests + bins.
   *
   * Concurrency contract:
   *  - If a request is already running, we don't start another one.
   *    We set pendingRefreshRef so one trailing refresh runs after it.
   *  - A foreground request (silent=false) owns the loading/error state.
   *    A silent request cannot start while a foreground one is in flight
   *    — it queues as a trailing refresh instead.
   *  - A silent request that's already running can be superseded by a
   *    foreground request: the foreground one starts immediately and the
   *    silent one's response is discarded.
   *
   * @param silent  When true: don't touch loading/error state.
   */
  const load = useCallback(
    async (silent = false) => {
      // Already running: queue a trailing refresh and exit.
      if (inFlightRef.current) {
        // A foreground request always wins — it can start immediately and
        // the running silent one's response will be discarded via requestId.
        const runningIsSilent = inFlightSilentRef.current;
        if (silent || !runningIsSilent) {
          pendingRefreshRef.current = true;
          return;
        }
        // else: running is silent, requested is foreground → fall through
        // and start a new foreground request that supersedes it.
      }

      const requestId = ++requestIdRef.current;
      inFlightRef.current = true;
      inFlightSilentRef.current = silent;
      if (!silent) {
        setLoading(true);
        setError("");
        setBinsError("");
      } else {
        // The silent path only clears pending if it's the winner.
        pendingRefreshRef.current = false;
      }

      try {
        const data = await maintenanceService.getAll();
        if (requestId !== requestIdRef.current) return;
        setRequests(data);
        if (!silent) setError("");
      } catch (err: unknown) {
        if (requestId !== requestIdRef.current) return;
        if (!silent) {
          setRequests([]);
          setError(
            err instanceof Error ? err.message : t("maintenance.loadError"),
          );
        }
      }

      try {
        const cards = await binService.getCards();
        if (requestId !== requestIdRef.current) return;
        setBins(cards);
        if (!silent) setBinsError("");
      } catch (err: unknown) {
        if (requestId !== requestIdRef.current) return;
        if (!silent) {
          setBins([]);
          setBinsError(
            err instanceof Error
              ? err.message
              : t("maintenance.binsLoadError", {
                  defaultValue:
                    "Failed to load bins. Report Issue is unavailable until bins load.",
                }),
          );
        }
      } finally {
        // Only the request that still owns the id may flip in-flight flags
        // and end loading. A superseded request must not touch them.
        if (requestId === requestIdRef.current) {
          inFlightRef.current = false;
          inFlightSilentRef.current = false;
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

  // Live refresh — debounced so bursts of WS events become one fetch.
  useEffect(() => {
    const onMaintenanceUpdated = () => {
      if (debounceTimerRef.current != null) {
        window.clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = window.setTimeout(() => {
        debounceTimerRef.current = null;
        void load(true);
      }, 400);
    };

    window.addEventListener("maintenance-updated", onMaintenanceUpdated);
    return () => {
      window.removeEventListener("maintenance-updated", onMaintenanceUpdated);
      if (debounceTimerRef.current != null) {
        window.clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };
  }, [load]);

  // Safety-net poll — silent, so no spinner flash. Uses the in-flight guard
  // so a slow backend can't stack requests.
  useEffect(() => {
    const id = window.setInterval(() => {
      void load(true);
    }, 30_000);
    return () => window.clearInterval(id);
  }, [load]);

  // Auto-open once when arriving with ?binId=
  useEffect(() => {
    const binIdParam = searchParams.get("binId");
    if (
      !binIdParam ||
      bins.length === 0 ||
      !bins.some((b) => b.id === binIdParam)
    ) {
      return;
    }

    if (autoOpenedForBin.current === binIdParam) {
      return;
    }
    autoOpenedForBin.current = binIdParam;

    setForm({
      binId: binIdParam,
      issueType: "battery",
      description: "",
    });
    setFormError("");
    setFormSuccess(false);
    setSubmittedSuccessfully(false);

    const timer = window.setTimeout(() => {
      setModalOpen(true);
    }, 220);

    return () => window.clearTimeout(timer);
  }, [bins, searchParams]);

  const openModal = () => {
    setForm({
      binId: bins[0]?.id || "",
      issueType: "battery",
      description: "",
    });
    setFormError("");
    setFormSuccess(false);
    setSubmittedSuccessfully(false);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess(false);
    if (!form.binId) {
      setFormError(t("maintenance.form.binRequired"));
      return;
    }
    try {
      setSubmitting(true);
      await maintenanceService.create({
        binId: form.binId,
        issueType: form.issueType,
        description: form.description.trim() || undefined,
      });
      setFormSuccess(true);
      setSubmittedSuccessfully(true);
      setTimeout(async () => {
        setModalOpen(false);
        setSubmittedSuccessfully(false);
        clearBinIdParam();
        await load(true);
      }, 800);
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : t("maintenance.form.submitError"),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const binName = (r: MaintenanceRequest) =>
    r.bin?.name || `${r.binId.slice(0, 8)}…`;
  const binLoc = (r: MaintenanceRequest) => r.bin?.locationName || "—";

  return {
    requests,
    bins,
    loading,
    error,
    binsError,
    modalOpen,
    submitting,
    submittedSuccessfully,
    formError,
    formSuccess,
    form,
    setForm,
    detail,
    setDetail,
    openModal,
    closeModal,
    handleSubmit,
    binName,
    binLoc,
    load,
  };
};
