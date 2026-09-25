import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { collectorService } from "../../../../services/collector.service";
import type { CollectionLog } from "../../../../types/collection-log";

export const useCollections = () => {
  const { t } = useTranslation();
  const [logs, setLogs] = useState<CollectionLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCollections = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await collectorService.getMyCollections();
        setLogs(Array.isArray(data) ? data : []);
      } catch (err: unknown) {
        const status =
          typeof err === "object" && err !== null && "response" in err
            ? (err as { response?: { status?: number } }).response?.status
            : undefined;

        if (status === 403) {
          setError(
            t("collectors.permissionDenied", {
              defaultValue: "You do not have permission to view collections.",
            }),
          );
        } else {
          setError(
            t("collectors.loadFailed", {
              defaultValue: "Failed to load collection history.",
            }),
          );
        }
      } finally {
        setLoading(false);
      }
    };
    void fetchCollections();
  }, [t]);

  return { logs, loading, error };
};
