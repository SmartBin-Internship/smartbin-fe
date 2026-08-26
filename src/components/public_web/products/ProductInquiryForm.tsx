import { useState, type ChangeEvent, type FormEvent } from "react";
import { Send } from "lucide-react";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000")
  .trim()
  .replace(/\/+$|^\s+|\s+$/g, "");

const HAS_CONTACT_ENDPOINT = import.meta.env.VITE_HAS_CONTACT === "true";

type ProductInquiryFormProps = {
  productName: string;
};

type InquiryFormData = {
  name: string;
  email: string;
  message: string;
  subject: string;
};

type FormStatus = "idle" | "loading" | "handoff" | "success" | "error";

const INITIAL_FORM_DATA: InquiryFormData = {
  name: "",
  email: "",
  message: "",
  subject: "",
};

export default function ProductInquiryForm({
  productName,
}: ProductInquiryFormProps) {
  const [formData, setFormData] = useState<InquiryFormData>({
    ...INITIAL_FORM_DATA,
    subject: `Product inquiry: ${productName}`,
  });
  const [status, setStatus] = useState<FormStatus>("idle");
  const [message, setMessage] = useState("");

  const isSubmitting = status === "loading";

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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const normalizedName = formData.name.trim();
    const normalizedEmail = formData.email.trim();
    const normalizedMessage = formData.message.trim();

    if (!normalizedName || !normalizedEmail || !normalizedMessage) {
      setStatus("error");
      setMessage(
        "Please fill in your name, email, and message before submitting.",
      );
      return;
    }

    setMessage("");

    if (!HAS_CONTACT_ENDPOINT) {
      const emailSubject = encodeURIComponent(
        formData.subject || "Product inquiry from SmartBin site",
      );
      const emailBody = encodeURIComponent(
        `Product: ${productName}\nName: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`,
      );
      const mailtoUrl = `mailto:info@smartbin.com.kh?subject=${emailSubject}&body=${emailBody}`;
      const MAX_MAILTO_URL_LENGTH = 1800;

      if (mailtoUrl.length > MAX_MAILTO_URL_LENGTH) {
        setStatus("error");
        setMessage(
          "Your message is too long for the email fallback. Please shorten it or email info@smartbin.com.kh directly. Your form details have been kept.",
        );
        return;
      }

      setStatus("handoff");
      setMessage(
        "Your email client should open with the inquiry prepared. Your information has been kept in case it does not.",
      );
      window.location.href = mailtoUrl;
      return;
    }

    setStatus("loading");

    try {
      const response = await fetch(`${API_BASE_URL}/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const contentType = response.headers.get("content-type") || "";
      let result: { message?: string } | null = null;

      if (response.status !== 204 && contentType.includes("application/json")) {
        result = (await response.json()) as { message?: string };
      }

      if (response.status === 404) {
        setStatus("error");
        setMessage(
          result?.message ||
            "The contact service is unavailable right now. Please email info@smartbin.com.kh. Your inquiry has been kept.",
        );
        return;
      }

      if (!response.ok) {
        throw new Error(result?.message || "Unable to send your inquiry.");
      }

      setStatus("success");
      setMessage("Your inquiry has been sent. We will contact you soon.");
      setFormData({
        ...INITIAL_FORM_DATA,
        subject: `Product inquiry: ${productName}`,
      });
    } catch (error) {
      setStatus("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to send your inquiry. Please try again later.",
      );
    }
  };

  return (
    <div className="rounded-4xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-900">
      <h3 className="text-xl font-semibold text-slate-950 dark:text-slate-100">
        Product inquiry
      </h3>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        Ask about {productName} and our support team will reach out with
        details.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Name
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Your name"
              required
              disabled={isSubmitting}
              className="mt-2 w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-200 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-cyan-400 dark:focus:ring-cyan-500/20"
            />
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Email
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
              disabled={isSubmitting}
              className="mt-2 w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-200 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-cyan-400 dark:focus:ring-cyan-500/20"
            />
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Message
            <textarea
              name="message"
              rows={4}
              value={formData.message}
              onChange={handleChange}
              placeholder="Tell us what you want to know about this product."
              required
              disabled={isSubmitting}
              className="mt-2 w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-200 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-cyan-400 dark:focus:ring-cyan-500/20"
            />
          </label>
        </div>

        {status === "loading" && (
          <div className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            Sending your inquiry...
          </div>
        )}

        {status !== "idle" && status !== "loading" && message && (
          <div
            role={status === "error" ? "alert" : "status"}
            aria-live="polite"
            className={`rounded-3xl border px-4 py-3 text-sm ${
              status === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                : status === "handoff"
                  ? "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-300"
                  : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-300"
            }`}
          >
            {message}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? "Sending..." : "Submit inquiry"}
          <Send size={16} aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
