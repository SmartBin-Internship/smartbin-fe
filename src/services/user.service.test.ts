import { describe, it, expect, vi, beforeEach } from "vitest";
import { userService } from "./user.service";
import { apiClient } from "../lib/api";

vi.mock("../lib/api", () => ({
  apiClient: {
    get: vi.fn(),
    patch: vi.fn(),
    post: vi.fn(),
  },
}));

describe("userService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ---------------------------------------------------------------
  // getProfile
  // ---------------------------------------------------------------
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

    it("should throw error when success is true but data is missing", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: true,
          statusCode: 200,
          message: "Success",
          data: null,
          timestamp: new Date().toISOString(),
        },
      });

      await expect(userService.getProfile()).rejects.toThrow(
        "Failed to fetch profile",
      );
    });

    it("should throw fallback message when message is empty", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          success: false,
          message: "",
        },
      });

      await expect(userService.getProfile()).rejects.toThrow(
        "Failed to fetch profile",
      );
    });

    it("should propagate network errors from apiClient", async () => {
      vi.mocked(apiClient.get).mockRejectedValue(new Error("Network error"));

      await expect(userService.getProfile()).rejects.toThrow("Network error");
    });
  });

  // ---------------------------------------------------------------
  // getLoginHistory
  // ---------------------------------------------------------------
  describe("getLoginHistory", () => {
    const history = [
      { id: "1", createdAt: "2026-09-01T00:00:00Z" },
      { id: "2", createdAt: "2026-09-02T00:00:00Z" },
    ];

    it("should unwrap an enveloped { data } response", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: { data: history } });

      const result = await userService.getLoginHistory();

      expect(result).toEqual(history);
      expect(apiClient.get).toHaveBeenCalledWith("/users/me/login-history", {
        params: { limit: 20 },
      });
    });

    it("should return a bare array response as-is", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: history });

      await expect(userService.getLoginHistory()).resolves.toEqual(history);
    });

    it("should pass a custom limit", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: [] });

      await userService.getLoginHistory(5);

      expect(apiClient.get).toHaveBeenCalledWith("/users/me/login-history", {
        params: { limit: 5 },
      });
    });

    it("should return empty array when envelope has no data", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: {} });

      await expect(userService.getLoginHistory()).resolves.toEqual([]);
    });

    it("should return empty array when body is null", async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: null });

      await expect(userService.getLoginHistory()).resolves.toEqual([]);
    });
  });

  // ---------------------------------------------------------------
  // updateProfile
  // ---------------------------------------------------------------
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

    it("should throw error when success is true but data is missing", async () => {
      vi.mocked(apiClient.patch).mockResolvedValue({
        data: {
          success: true,
          statusCode: 200,
          message: "Success",
          data: null,
          timestamp: new Date().toISOString(),
        },
      });

      await expect(
        userService.updateProfile({ name: "Jane Doe" }),
      ).rejects.toThrow("Failed to update profile");
    });

    it("should throw fallback message when message is empty", async () => {
      vi.mocked(apiClient.patch).mockResolvedValue({
        data: {
          success: false,
          message: "",
        },
      });

      await expect(
        userService.updateProfile({ name: "Jane Doe" }),
      ).rejects.toThrow("Failed to update profile");
    });
  });

  // ---------------------------------------------------------------
  // uploadAvatar
  // ---------------------------------------------------------------
  describe("uploadAvatar", () => {
    const makeFile = () =>
      new File(["avatar-bytes"], "avatar.png", { type: "image/png" });

    it("should upload avatar successfully and send multipart field 'file'", async () => {
      const mockUser = {
        id: "1",
        name: "John Doe",
        email: "john@example.com",
        role: "owner",
        avatarUrl: "https://cdn.example.com/avatar.png",
      };

      vi.mocked(apiClient.post).mockResolvedValue({
        data: {
          success: true,
          statusCode: 200,
          message: "Avatar uploaded",
          data: mockUser,
          timestamp: new Date().toISOString(),
        },
      });

      const file = makeFile();
      const result = await userService.uploadAvatar(file);

      expect(result).toEqual(mockUser);
      expect(apiClient.post).toHaveBeenCalledTimes(1);

      const [url, body] = vi.mocked(apiClient.post).mock.calls[0];

      expect(url).toBe("/users/profile/avatar");
      expect(body).toBeInstanceOf(FormData);
      expect((body as FormData).get("file")).toBe(file);
    });

    it("should NOT set Content-Type manually (let axios set boundary)", async () => {
      vi.mocked(apiClient.post).mockResolvedValue({
        data: {
          success: true,
          statusCode: 200,
          message: "Avatar uploaded",
          data: { id: "1" },
          timestamp: new Date().toISOString(),
        },
      });

      await userService.uploadAvatar(makeFile());

      const [, , config] = vi.mocked(apiClient.post).mock.calls[0];
      // Service intentionally passes no config (or at least no Content-Type)
      expect(config).toBeUndefined();
    });

    it("should throw error when upload fails", async () => {
      vi.mocked(apiClient.post).mockResolvedValue({
        data: {
          success: false,
          message: "Failed to upload avatar",
        },
      });

      await expect(userService.uploadAvatar(makeFile())).rejects.toThrow(
        "Failed to upload avatar",
      );
    });

    it("should throw error when success is true but data is missing", async () => {
      vi.mocked(apiClient.post).mockResolvedValue({
        data: {
          success: true,
          statusCode: 200,
          message: "Success",
          data: null,
          timestamp: new Date().toISOString(),
        },
      });

      await expect(userService.uploadAvatar(makeFile())).rejects.toThrow(
        "Failed to upload avatar",
      );
    });

    it("should throw fallback message when message is empty", async () => {
      vi.mocked(apiClient.post).mockResolvedValue({
        data: { success: false, message: "" },
      });

      await expect(userService.uploadAvatar(makeFile())).rejects.toThrow(
        "Failed to upload avatar",
      );
    });
  });

  // ---------------------------------------------------------------
  // changePassword
  // ---------------------------------------------------------------
  describe("changePassword", () => {
    const currentPassword = "oldPassword123";
    const newPassword = "newPassword456";

    it("should change password successfully and resolve with undefined", async () => {
      vi.mocked(apiClient.patch).mockResolvedValue({
        data: {
          success: true,
          statusCode: 200,
          message: "Password changed successfully",
        },
      });

      const result = await userService.changePassword(
        currentPassword,
        newPassword,
      );

      expect(result).toBeUndefined();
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

    it("should throw fallback message when message is empty", async () => {
      vi.mocked(apiClient.patch).mockResolvedValue({
        data: { success: false, message: "" },
      });

      await expect(
        userService.changePassword(currentPassword, newPassword),
      ).rejects.toThrow("Failed to change password");
    });
  });
});
