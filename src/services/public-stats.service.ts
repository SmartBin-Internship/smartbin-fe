import { publicApi, unwrap, type ApiEnvelope } from "../lib/publicApi";

/**
 * The three headline rates behind the Home hero's stat tiles, from
 * `GET /public/stats`. The backend narrows these out of the same
 * `getPlatformStats` the admin Reports page and the CMS content preview read,
 * so the public hero shows the figures the editor previewed.
 */
export interface PublicStats {
  gatewayOnlineRatePct: number;
  alertResolutionRatePct: number;
  overflowsTrendPct: number;
}

export const publicStatsService = {
  getPublicStats: async (signal?: AbortSignal): Promise<PublicStats> => {
    const res = await publicApi.get<ApiEnvelope<PublicStats>>("/public/stats", {
      signal,
    });
    return unwrap(res);
  },
};

export default publicStatsService;
