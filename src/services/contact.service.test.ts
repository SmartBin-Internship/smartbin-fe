import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  CONTACT_INBOX,
  sendContactMessage,
  type ContactMessagePayload,
} from "./contact.service";
import { publicApi } from "../lib/publicApi";

vi.mock("../lib/publicApi", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/publicApi")>();
  return { ...actual, publicApi: { post: vi.fn() } };
});

const mockPost = vi.mocked(publicApi.post);

const payload: ContactMessagePayload = {
  email: "visitor@example.com",
  subject: "Product & pricing",
  message: "How much is a pilot deployment?",
};

function respond(data: unknown, success = true) {
  mockPost.mockResolvedValue({
    data: { success, statusCode: 201, message: "Created", data },
  } as never);
}

describe("sendContactMessage", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.resetAllMocks());

  it("posts the payload to the public contact endpoint", async () => {
    respond({ id: "msg-1", createdAt: "2026-09-23T10:00:00.000Z" });

    await sendContactMessage(payload);

    expect(mockPost).toHaveBeenCalledWith("/public/contact", payload);
  });

  it("unwraps the envelope and returns the stored message", async () => {
    respond({ id: "msg-1", createdAt: "2026-09-23T10:00:00.000Z" });

    const result = await sendContactMessage(payload);

    expect(result).toEqual({
      id: "msg-1",
      createdAt: "2026-09-23T10:00:00.000Z",
    });
  });

  // The form clears its fields only on success, so a `success: false` body
  // has to reject rather than resolve with an empty result.
  it("rejects when the backend reports failure", async () => {
    respond(null, false);

    await expect(sendContactMessage(payload)).rejects.toThrow("Created");
  });

  // The form maps transport errors to its own copy, so they must surface
  // instead of being swallowed here.
  it("propagates a rejected request", async () => {
    mockPost.mockRejectedValue(new Error("Network error"));

    await expect(sendContactMessage(payload)).rejects.toThrow("Network error");
  });
});

describe("CONTACT_INBOX", () => {
  it("is the address the contact form advertises", () => {
    expect(CONTACT_INBOX).toBe("soksedthavc0125@gmail.com");
  });
});
