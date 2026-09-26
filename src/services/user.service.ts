import { apiClient } from "../lib/api";
import type { LoginHistoryItem, User } from "../types/user";

type LoginHistoryResponse = LoginHistoryItem[] | { data?: LoginHistoryItem[] };

interface ProfileResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: User;
  timestamp: string;
}

export const userService = {
  getProfile: async (): Promise<User> => {
    const response = await apiClient.get<ProfileResponse>("/users/profile");
    const body = response.data;

    if (!body.success) {
      throw new Error(body.message || "Failed to fetch profile");
    }
    if (!body.data) {
      throw new Error("Failed to fetch profile");
    }

    return body.data;
  },

  getLoginHistory: async (limit = 20): Promise<LoginHistoryItem[]> => {
    const response = await apiClient.get<LoginHistoryResponse>(
      "/users/me/login-history",
      { params: { limit } },
    );
    const body = response.data;

    if (body && !Array.isArray(body) && body.data !== undefined) {
      return body.data;
    }
    return Array.isArray(body) ? body : [];
  },

  updateProfile: async (data: Partial<User>): Promise<User> => {
    const response = await apiClient.patch<ProfileResponse>(
      "/users/profile",
      data,
    );
    const body = response.data;

    if (!body.success) {
      throw new Error(body.message || "Failed to update profile");
    }
    if (!body.data) {
      throw new Error("Failed to update profile");
    }

    return body.data;
  },

  /** Upload avatar from local computer (multipart field name: file) */
  uploadAvatar: async (file: File): Promise<User> => {
    const formData = new FormData();
    formData.append("file", file);

    // Do NOT set Content-Type manually — axios/browser must set boundary
    const response = await apiClient.post<ProfileResponse>(
      "/users/profile/avatar",
      formData,
    );
    const body = response.data;

    if (!body.success) {
      throw new Error(body.message || "Failed to upload avatar");
    }
    if (!body.data) {
      throw new Error("Failed to upload avatar");
    }

    return body.data;
  },

  changePassword: async (
    currentPassword: string,
    newPassword: string,
  ): Promise<void> => {
    const response = await apiClient.patch("/users/change-password", {
      currentPassword,
      newPassword,
    });

    if (!response.data.success) {
      throw new Error(response.data.message || "Failed to change password");
    }
  },
};
