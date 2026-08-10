import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Send } from "lucide-react";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
)
  .trim()
  .replace(/\/+$/, "");

const HAS_CONTACT_ENDPOINT =
  import.meta.env.VITE_HAS_CONTACT === "true";

type FormStatus =
  | "idle"
  | "loading"
  | "handoff"
  | "success"
  | "error";

type ContactFormData = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

type ContactResponse = {
  message?: string;
};

const INITIAL_FORM_DATA: ContactFormData = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

export default function ContactForm() {
  const [formData, setFormData] =
    useState<ContactFormData>(INITIAL_FORM_DATA);

  const [status, setStatus] =
    useState<FormStatus>("idle");

  const [message, setMessage] = useState("");

  const isSubmitting = status === "loading";

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setMessage("");

    /*
     * Trim all submitted values.
     *
     * HTML `required` accepts whitespace-only values for text
     * inputs and textareas, so we validate the trimmed values
     * before either the mailto fallback or API request.
     */
    const submissionData: ContactFormData = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      subject: formData.subject.trim(),
      message: formData.message.trim(),
    };

    if (
      !submissionData.name ||
      !submissionData.email ||
      !submissionData.subject ||
      !submissionData.message
    ) {
      setStatus("error");
      setMessage(
        "Please complete all fields. Name, email, subject, and message cannot contain only spaces.",
      );

      return;
    }

    /*
     * A mailto URL cannot confirm that an email client opened
     * or that the message was sent. Keep the form data so the
     * user can copy it manually if the mail application fails.
     */
    if (!HAS_CONTACT_ENDPOINT) {
      const emailSubject = encodeURIComponent(
        submissionData.subject,
      );

      const emailBodyText =
        `Name: ${submissionData.name}\n` +
        `Email: ${submissionData.email}\n\n` +
        submissionData.message;

      const emailBody =
        encodeURIComponent(emailBodyText);

      const mailtoUrl =
        `mailto:info@smartbin.com.kh` +
        `?subject=${emailSubject}` +
        `&body=${emailBody}`;

      const MAX_MAILTO_URL_LENGTH = 1800;

      if (
        mailtoUrl.length > MAX_MAILTO_URL_LENGTH
      ) {
        setStatus("error");

        setMessage(
          "Your message is too long for the email fallback. " +
            "Please shorten it or email info@smartbin.com.kh directly. " +
            "Your form details have been kept.",
        );

        return;
      }

      setStatus("handoff");

      setMessage(
        "Your email application should open with the message prepared. " +
          "Your form details have been kept in case it does not open.",
      );

      window.location.href = mailtoUrl;

      return;
    }

    setStatus("loading");

    try {
      const response = await fetch(
        `${API_BASE_URL}/contact`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },

          // Send the trimmed values, not the raw form values.
          body: JSON.stringify(submissionData),
        },
      );

      let result: ContactResponse | null = null;

      if (response.status !== 204) {
        const contentType =
          response.headers.get(
            "content-type",
          ) || "";

        if (
          contentType.includes(
            "application/json",
          )
        ) {
          try {
            result =
              (await response.json()) as ContactResponse;
          } catch {
            result = null;
          }
        } else {
          try {
            const responseText =
              await response.text();

            result = responseText
              ? {
                  message: responseText,
                }
              : null;
          } catch {
            result = null;
          }
        }
      }

      if (response.status === 404) {
        setStatus("error");

        setMessage(
          result?.message ||
            "The contact service is currently unavailable. " +
              "Please email info@smartbin.com.kh. " +
              "Your form details have been kept.",
        );

        return;
      }

      if (!response.ok) {
        throw new Error(
          result?.message ||
            "Unable to send your message.",
        );
      }

      setStatus("success");

      setMessage(
        result?.message ||
          "Your message has been received. We will contact you shortly.",
      );

      // Clear only after confirmed API success.
      setFormData(INITIAL_FORM_DATA);
    } catch (error) {
      setStatus("error");

      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to send your message.",
      );
    }
  };

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));

    if (
      status !== "idle" &&
      status !== "loading"
    ) {
      setStatus("idle");
      setMessage("");
    }
  };

  return (
    <div className="rounded-[2rem] border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-cyan-50 p-6 shadow-lg shadow-slate-200/60 dark:border-slate-700 dark:from-slate-900 dark:via-slate-800 dark:to-slate-700 dark:text-slate-100 sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600 dark:text-cyan-300">
        Send a Message
      </p>

      <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
        We'd love to hear from you
      </h2>

      <form
        id="contact-form"
        onSubmit={handleSubmit}
        className="mt-6 scroll-mt-24 space-y-4"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
              Name
            </span>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Your name"
              autoComplete="name"
              required
              disabled={isSubmitting}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:disabled:bg-slate-900 dark:disabled:text-slate-500"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
              Email
            </span>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="your@email.com"
              autoComplete="email"
              required
              disabled={isSubmitting}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:disabled:bg-slate-900 dark:disabled:text-slate-500"
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
            Subject
          </span>

          <input
            type="text"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            placeholder="How can we help?"
            required
            disabled={isSubmitting}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:disabled:bg-slate-900 dark:disabled:text-slate-500"
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
            Message
          </span>

          <textarea
            name="message"
            value={formData.message}
            onChange={handleChange}
            placeholder="Your message..."
            rows={5}
            required
            disabled={isSubmitting}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:disabled:bg-slate-900 dark:disabled:text-slate-500"
          />
        </label>

        {status === "loading" && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            Sending your message...
          </div>
        )}

        {status !== "idle" &&
          status !== "loading" &&
          message && (
            <div
              role={
                status === "error"
                  ? "alert"
                  : "status"
              }
              aria-live="polite"
              className={`rounded-xl border px-4 py-3 text-sm ${
                status === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                  : status === "handoff"
                    ? "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-300"
                    : "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300"
              }`}
            >
              {message}
            </div>
          )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting
            ? "Sending..."
            : "Send Message"}

          <Send
            size={16}
            aria-hidden="true"
          />
        </button>
      </form>
    </div>
  );
}