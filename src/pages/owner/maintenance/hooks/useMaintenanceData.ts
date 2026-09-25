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

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    setBinsError("");

    try {
      setRequests(await maintenanceService.getAll());
    } catch (err: unknown) {
      setRequests([]);
      setError(err instanceof Error ? err.message : t("maintenance.loadError"));
    }

    try {
      setBins(await binService.getCards());
    } catch (err: unknown) {
      setBins([]);
      setBinsError(
        err instanceof Error
          ? err.message
          : t("maintenance.binsLoadError", {
              defaultValue:
                "Failed to load bins. Report Issue is unavailable until bins load.",
            }),
      );
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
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
        clearBinIdParam(); // stop modal from reopening
        await load();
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
