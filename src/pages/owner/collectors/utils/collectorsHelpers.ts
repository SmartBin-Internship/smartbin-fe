import type { CollectionLog } from "../../../../types/collection-log";

export const formatDate = (dateString: string, language: string) => {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(language, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

export const getStats = (logs: CollectionLog[]) => {
  const totalCollections = logs.length;
  const distinctCollectors = new Set(
    logs.filter((l) => l.collector?.id).map((l) => l.collector!.id),
  ).size;
  const missingCollectorRecords = logs.filter((l) => !l.collector).length;
  const lastCollection = logs.length > 0 ? logs[0].collectedAt : null;
  return {
    totalCollections,
    distinctCollectors,
    missingCollectorRecords,
    lastCollection,
  };
};
