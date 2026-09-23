import { publicApi, unwrap, type ApiEnvelope } from "../lib/publicApi";

/** Inbox that every message from the public contact form is delivered to. */
export const CONTACT_INBOX = "soksedthavc0125@gmail.com";

export interface ContactMessagePayload {
  email: string;
  subject: string;
  message: string;
}

export interface ContactMessageResult {
  id: string;
  createdAt: string;
}

/**
 * Hand a visitor's message to the backend, which stores it and forwards it to
 * {@link CONTACT_INBOX}. Requires `POST /public/contact` on smartbin-be.
 */
export async function sendContactMessage(
  payload: ContactMessagePayload,
): Promise<ContactMessageResult> {
  const response = await publicApi.post<ApiEnvelope<ContactMessageResult>>(
    "/public/contact",
    payload,
  );
  return unwrap(response);
}
