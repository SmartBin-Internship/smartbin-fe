import { describe, it, expect, vi, beforeEach } from "vitest";
import { userService } from "./user.service";
import { apiClient } from "../lib/api";

vi.mock("../lib/api", () => ({
  apiClient: {
    get: vi.fn(),
    patch: vi.fn(),
  },
}));

describe("userService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getProfile", () => {
    it("should fetch user profile successfully", async () => {
      const mockUser = {
        id: "1",
        name: "John Doe",
        email: "john@example.com",
        role: "owner",
      };

      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          statusCode: 200,
          message: "Success",
          data: mockUser,
          timestamp: new Date().toISOString(),
        },
      });

      const result = await userService.getProfile();

      expect(result).toEqual(mockUser);
      expect(apiClient.get).toHaveBeenCalledWith("/users/profile");
    });

    it("should throw error when response is unsuccessful", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: false,
          message: "Failed to fetch profile",
        },
      });

      await expect(userService.getProfile()).rejects.toThrow(
        "Failed to fetch profile",
      );
    });
  });

  describe("updateProfile", () => {
    it("should update user profile successfully", async () => {
      const mockUser = {
        id: "1",
        name: "Jane Doe",
        email: "jane@example.com",
        role: "owner",
      };

      const updateData = { name: "Jane Doe" };

      vi.mocked(apiClient.patch).mockResolvedValue({
        data: {
          success: true,
          statusCode: 200,
          message: "Success",
          data: mockUser,
          timestamp: new Date().toISOString(),
        },
      });

      const result = await userService.updateProfile(updateData);

      expect(result).toEqual(mockUser);
      expect(apiClient.patch).toHaveBeenCalledWith(
        "/users/profile",
        updateData,
      );
    });

    it("should throw error when update fails", async () => {
      const updateData = { name: "Jane Doe" };

      vi.mocked(apiClient.patch).mockResolvedValue({
        data: {
          success: false,
          message: "Failed to update profile",
        },
      });

      await expect(userService.updateProfile(updateData)).rejects.toThrow(
        "Failed to update profile",
      );
    });
  });

  describe("changePassword", () => {
    const currentPassword = "oldPassword123";
    const newPassword = "newPassword456";

    it("should change password successfully", async () => {
      vi.mocked(apiClient.patch).mockResolvedValue({
        data: {
          success: true,
          statusCode: 200,
          message: "Password changed successfully",
        },
      });

      await userService.changePassword(currentPassword, newPassword);

      expect(apiClient.patch).toHaveBeenCalledWith("/users/change-password", {
        currentPassword,
        newPassword,
      });
    });

    it("should throw error when password change fails", async () => {
      vi.mocked(apiClient.patch).mockResolvedValue({
        data: {
          success: false,
          message: "Current password is incorrect",
        },
      });

      await expect(
        userService.changePassword(currentPassword, newPassword),
      ).rejects.toThrow("Current password is incorrect");
    });
  });
});
