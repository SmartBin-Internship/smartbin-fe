import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { binService } from "../../../../services/bin.service";
import type { BinCard } from "../../../../types/bin";

export const useBins = () => {
  const { t } = useTranslation();
  const [bins, setBins] = useState<BinCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const dataLoaded = useRef(false);
  const requestIdRef = useRef(0);
  const debounceTimerRef = useRef<number | null>(null);

  const loadBins = useCallback(
    async (silent = false) => {
      const requestId = ++requestIdRef.current;
      try {
        if (!silent) {
          setLoading(true);
          setError("");
        }
        const data = await binService.getCards();
        // Stale response — ignore completely
        if (requestId !== requestIdRef.current) return;

        setBins(data);
        setError("");
        // Latest success always ends the spinner (even if this call was silent)
        setLoading(false);
      } catch (err: unknown) {
        if (requestId !== requestIdRef.current) return;
        if (!silent) {
          setError(err instanceof Error ? err.message : t("bins.loadError"));
          setBins([]);
        }
        setLoading(false);
      }
    },
    [t],
  );

  useEffect(() => {
    if (!dataLoaded.current) {
      void loadBins(false);
      dataLoaded.current = true;
    }
  }, [loadBins]);

  useEffect(() => {
    const onBinUpdated = () => {
      if (debounceTimerRef.current != null) {
        window.clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = window.setTimeout(() => {
        debounceTimerRef.current = null;
        void loadBins(true);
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
  }, [loadBins]);

  return { bins, loading, error, loadBins };
};
