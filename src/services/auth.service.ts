import { apiClient } from "../lib/api";
import { clearAuthTokens, getAuthToken } from "../utils/auth";

interface LoginPayload {
  email: string;
  password: string;
  rememberMe: boolean;
}

interface LoginResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: {
    accessToken: string;
  };
  timestamp: string;
}

export const authService = {
  login: async (credentials: LoginPayload): Promise<string> => {
    try {
      const response = await apiClient.post<LoginResponse>("/auth/login", {
        email: credentials.email,
        password: credentials.password,
      });

      if (!response.data.success || !response.data.data?.accessToken) {
        throw new Error(response.data.message || "Login failed");
      }

      const token = response.data.data.accessToken;

      localStorage.removeItem("accessToken");
      sessionStorage.removeItem("accessToken");

      if (credentials.rememberMe) {
        localStorage.setItem("accessToken", token);
      } else {
        sessionStorage.setItem("accessToken", token);
      }

      return token;
    } catch (error: any) {
      const message = error.response?.data?.message
        ? Array.isArray(error.response.data.message)
          ? error.response.data.message.join(", ")
          : error.response.data.message
        : error.message || "Network error. Please try again.";

      throw new Error(message);
    }
  },

  logout: () => {
    clearAuthTokens();
    localStorage.removeItem("smartbin_recent_searches_guest");
  },

  getToken: getAuthToken,
};
