import { apiClient } from "../lib/api";
import type { User } from "../types/user";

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

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.message || "Failed to fetch profile");
    }

    return response.data.data;
  },

  updateProfile: async (data: Partial<User>): Promise<User> => {
    const response = await apiClient.patch<ProfileResponse>(
      "/users/profile",
      data,
    );

    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.message || "Failed to update profile");
    }

    return response.data.data;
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
