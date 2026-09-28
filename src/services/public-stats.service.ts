import { publicApi, unwrap, type ApiEnvelope } from "../lib/publicApi";

/**
 * The live figures behind the Home hero's stat tiles, from `GET /public/stats`.
 * The backend narrows these out of the same `getPlatformStats` the admin
 * Reports page and the CMS content preview read, so the public hero shows the
 * figures the editor previewed. `wasteCollectedKg` covers the last 30 days.
 *
 * Each field is `null` when the response didn't carry a usable value for it —
 * e.g. a backend still on the older percentage-based contract during a
 * rollout — so the hero shows its placeholder instead of crashing.
 */
export interface PublicStats {
  registeredBins: number | null;
  wasteCollectedKg: number | null;
}

/** A non-negative finite number, or `null` for anything else. */
function toCount(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : null;
}

export const publicStatsService = {
  getPublicStats: async (signal?: AbortSignal): Promise<PublicStats> => {
    const res = await publicApi.get<ApiEnvelope<unknown>>("/public/stats", {
      signal,
    });
    // `unwrap` only checks the envelope, not the payload's shape.
    const data = unwrap(res);
    const raw =
      data && typeof data === "object" ? (data as Record<string, unknown>) : {};
    return {
      registeredBins: toCount(raw.registeredBins),
      wasteCollectedKg: toCount(raw.wasteCollectedKg),
    };
  },
};

export default publicStatsService;
