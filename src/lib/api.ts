import axios from "axios";
import { getAuthToken, clearAuthTokens } from "../utils/auth";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const apiClient = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
    // Free ngrok: skip browser warning page so XHR/fetch get JSON, not HTML
    "ngrok-skip-browser-warning": "true",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Avatar upload (FormData) needs multipart boundary from the browser.
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url === "/auth/login";

    if (error.response?.status === 401 && !isLoginRequest) {
      clearAuthTokens();
      window.location.replace("/login");
    }
    return Promise.reject(error);
  },
);

export default apiClient;
