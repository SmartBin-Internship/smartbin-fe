import axios, { type AxiosResponse } from "axios";

/**
 * Transport for the public marketing site. Unlike `./api`, it attaches no auth
 * token and never redirects to the login route — the public_web pages have no
 * session and a 401 should surface as a normal error.
 */
const baseURL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const publicApi = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

export interface ApiEnvelope<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  timestamp?: string;
}

/** Unwrap the standard `{ success, data, ... }` response envelope. */
export function unwrap<T>(response: AxiosResponse<ApiEnvelope<T>>): T {
  const body = response.data;
  if (!body?.success) {
    throw new Error(body?.message || "Request failed");
  }
  return body.data;
}

export default publicApi;
