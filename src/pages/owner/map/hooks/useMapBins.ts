import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { binService } from "../../../../services/bin.service";
import type { BinCard } from "../../../../types/bin";

export const useMapBins = () => {
  const { t } = useTranslation();
  const [bins, setBins] = useState<BinCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const requestIdRef = useRef(0);
  const debounceTimerRef = useRef<number | null>(null);
  const inFlightRef = useRef(false);
  const pendingRefreshRef = useRef(false);
  // true only for first successful load and when user changes filter
  const [shouldFitBounds, setShouldFitBounds] = useState(true);

  const load = useCallback(
    async (silent = false) => {
      if (silent && inFlightRef.current) {
        pendingRefreshRef.current = true;
        return;
      }

      const requestId = ++requestIdRef.current;
      inFlightRef.current = true;
      if (silent) pendingRefreshRef.current = false;

      try {
        if (!silent) {
          setLoading(true);
          setError("");
        }
        const data = await binService.getCards();
        if (requestId !== requestIdRef.current) return;
        setBins(data.filter((b) => b.latitude != null && b.longitude != null));
        setError("");
        setLoading(false);
        // First non-silent load: allow FitBounds once, then lock viewport
        if (!silent) {
          setShouldFitBounds(true);
        }
      } catch (err: unknown) {
        if (requestId !== requestIdRef.current) return;
        if (!silent) {
          setBins([]);
          setError(err instanceof Error ? err.message : t("map.failedLoadMap"));
        }
        setLoading(false);
      } finally {
        inFlightRef.current = false;
        if (pendingRefreshRef.current) {
          pendingRefreshRef.current = false;
          void load(true);
        }
      }
    },
    [t],
  );

  useEffect(() => {
    void load(false);
  }, [load]);

  // After FitBounds runs once for initial data, stop auto-fitting on later bin array updates
  useEffect(() => {
    if (!shouldFitBounds || bins.length === 0) return;
    const id = window.setTimeout(() => setShouldFitBounds(false), 0);
    return () => window.clearTimeout(id);
  }, [shouldFitBounds, bins]);

  useEffect(() => {
    const onBinUpdated = () => {
      if (debounceTimerRef.current != null) {
        window.clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = window.setTimeout(() => {
        debounceTimerRef.current = null;
        void load(true); // silent → does not set shouldFitBounds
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
  }, [load]);

  return {
    bins,
    loading,
    error,
    shouldFitBounds,
    setShouldFitBounds,
    load,
  };
};
