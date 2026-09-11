import axios from "axios";
import { getAuthToken, clearAuthTokens } from "../utils/auth";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const apiClient = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Avatar upload (FormData) needs multipart boundary from the browser.
  // If we keep application/json, Multer rejects the body → 400.
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }

  return config;
});

// Clear session on 401
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearAuthTokens();
      window.location.href = `${window.location.pathname}#/login`;
    }
    return Promise.reject(error);
  },
);

export default apiClient;
