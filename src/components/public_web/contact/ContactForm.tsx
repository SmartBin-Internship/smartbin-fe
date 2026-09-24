import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import axios from "axios";
import { AtSign, Loader2, Mail, Send } from "lucide-react";
import {
  CONTACT_INBOX,
  sendContactMessage,
} from "../../../services/contact.service";

const HAS_CONTACT_ENDPOINT = import.meta.env.VITE_HAS_CONTACT === "true";

const MAX_MESSAGE_LENGTH = 2000;

/** Quick-picks that fill the subject so most visitors never type one. */
const SUBJECT_SUGGESTIONS = [
  "General enquiry",
  "Product & pricing",
  "Technical support",
  "Partnership",
  "Other",
];

type FormStatus = "idle" | "loading" | "handoff" | "success" | "error";

type ContactFormData = {
  email: string;
  subject: string;
  message: string;
};

const INITIAL_FORM_DATA: ContactFormData = {
  email: "",
  subject: "",
  message: "",
};

const FIELD_CLASSNAME =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:disabled:bg-slate-900 dark:disabled:text-slate-500";

function describeError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return (
        "Could not reach the server. " +
        `Please try again, or email ${CONTACT_INBOX} directly. ` +
        "Your form details have been kept."
      );
    }

    if (error.response.status === 404) {
      return (
        "The contact service is currently unavailable. " +
        `Please email ${CONTACT_INBOX} directly. ` +
        "Your form details have been kept."
      );
    }

    const body = error.response.data as { message?: string } | undefined;

    if (body?.message) {
      return body.message;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Unable to send your message.";
}

export default function ContactForm() {
  const [formData, setFormData] = useState<ContactFormData>(INITIAL_FORM_DATA);

  const [status, setStatus] = useState<FormStatus>("idle");

  const [message, setMessage] = useState("");

  const isSubmitting = status === "loading";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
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
      email: formData.email.trim(),
      subject: formData.subject.trim(),
      message: formData.message.trim(),
    };

    if (
      !submissionData.email ||
      !submissionData.subject ||
      !submissionData.message
    ) {
      setStatus("error");
      setMessage(
        "Please complete all fields. Email, subject, and message cannot contain only spaces.",
      );

      return;
    }

    /*
     * A mailto URL cannot confirm that an email client opened
     * or that the message was sent. Keep the form data so the
     * user can copy it manually if the mail application fails.
     */
    if (!HAS_CONTACT_ENDPOINT) {
      const emailSubject = encodeURIComponent(submissionData.subject);

      const emailBodyText =
        `Reply to: ${submissionData.email}\n\n` + submissionData.message;

      const emailBody = encodeURIComponent(emailBodyText);

      const mailtoUrl =
        `mailto:${CONTACT_INBOX}` +
        `?subject=${emailSubject}` +
        `&body=${emailBody}`;

      const MAX_MAILTO_URL_LENGTH = 1800;

      if (mailtoUrl.length > MAX_MAILTO_URL_LENGTH) {
        setStatus("error");

        setMessage(
          "Your message is too long for the email fallback. " +
            `Please shorten it or email ${CONTACT_INBOX} directly. ` +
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
      await sendContactMessage(submissionData);

      setStatus("success");

      setMessage(
        `Your message is on its way to ${CONTACT_INBOX}. We will reply to ${submissionData.email}.`,
      );

      // Clear only after confirmed API success.
      setFormData(INITIAL_FORM_DATA);
    } catch (error) {
      setStatus("error");

      setMessage(describeError(error));
    }
  };

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));

    if (status !== "idle" && status !== "loading") {
      setStatus("idle");
      setMessage("");
    }
  };

  const pickSubject = (subject: string) => {
    setFormData((currentData) => ({ ...currentData, subject }));

    if (status !== "idle" && status !== "loading") {
      setStatus("idle");
      setMessage("");
    }
  };

  const remaining = MAX_MESSAGE_LENGTH - formData.message.length;

  return (
    <div className="rounded-[2rem] border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-cyan-50 p-6 shadow-lg shadow-slate-200/60 dark:border-slate-700 dark:from-slate-900 dark:via-slate-800 dark:to-slate-700 dark:text-slate-100 sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600 dark:text-cyan-300">
        Send a Message
      </p>

      <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
        We'd love to hear from you
      </h2>
      <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
        Tell us what you need and we'll connect you with the right person.
      </p>

      {/* Where the message lands — stated before the visitor types anything. */}
      <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-blue-200 bg-blue-50/80 px-4 py-3 dark:border-cyan-900 dark:bg-cyan-950/40">
        <Mail
          size={16}
          aria-hidden="true"
          className="shrink-0 text-blue-600 dark:text-cyan-300"
        />
        <span className="text-sm text-blue-900 dark:text-cyan-100">
          Delivered to
        </span>
        <a
          href={`mailto:${CONTACT_INBOX}`}
          className="text-sm font-semibold text-blue-700 underline-offset-2 hover:underline dark:text-cyan-200"
        >
          {CONTACT_INBOX}
        </a>
      </div>

      <form
        id="contact-form"
        onSubmit={handleSubmit}
        className="mt-6 scroll-mt-24 space-y-5"
      >
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
            Your email
          </span>

          <div className="relative">
            <AtSign
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
            />

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="your@email.com"
              autoComplete="email"
              maxLength={180}
              required
              disabled={isSubmitting}
              aria-describedby="contact-email-hint"
              className={`${FIELD_CLASSNAME} pl-10`}
            />
          </div>

          <span
            id="contact-email-hint"
            className="mt-2 block text-xs text-slate-500 dark:text-slate-400"
          >
            We reply to this address — please double-check it.
          </span>
        </label>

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
            maxLength={150}
            required
            disabled={isSubmitting}
            className={FIELD_CLASSNAME}
          />
        </label>

        <div className="flex flex-wrap gap-2">
          {SUBJECT_SUGGESTIONS.map((suggestion) => {
            const isActive = formData.subject === suggestion;

            return (
              <button
                key={suggestion}
                type="button"
                onClick={() => pickSubject(suggestion)}
                disabled={isSubmitting}
                aria-pressed={isActive}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  isActive
                    ? "border-blue-600 bg-blue-600 text-white dark:border-cyan-400 dark:bg-cyan-500 dark:text-slate-950"
                    : "border-slate-200 bg-white text-slate-600 hover:border-blue-400 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-cyan-400 dark:hover:text-cyan-200"
                }`}
              >
                {suggestion}
              </button>
            );
          })}
        </div>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
            Message
          </span>

          <textarea
            name="message"
            value={formData.message}
            onChange={handleChange}
            placeholder="Tell us how we can help..."
            rows={6}
            maxLength={MAX_MESSAGE_LENGTH}
            required
            disabled={isSubmitting}
            className={`${FIELD_CLASSNAME} resize-y`}
          />

          <span className="mt-2 block text-right text-xs text-slate-500 dark:text-slate-400">
            {remaining} characters left
          </span>
        </label>

        {status !== "idle" && message && (
          <div
            role={status === "error" ? "alert" : "status"}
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

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                Sending...
                <Loader2
                  size={16}
                  aria-hidden="true"
                  className="animate-spin"
                />
              </>
            ) : (
              <>
                Send Message
                <Send size={16} aria-hidden="true" />
              </>
            )}
          </button>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Your details are used only to answer this message.
          </p>
        </div>
      </form>
    </div>
  );
}
