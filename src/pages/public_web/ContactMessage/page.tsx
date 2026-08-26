import { ArrowLeft, CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { ContactForm } from "../../../components/public_web/contact";

export function ContactMessage() {
  return (
    <div>
      <section className="pb-10">
        <Link
          to="/contact"
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 transition hover:text-blue-900 dark:text-cyan-300 dark:hover:text-cyan-200"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Back to contact
        </Link>
        <div className="mt-6 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600 dark:text-cyan-300">
            Contact support
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl dark:text-white">
            Tell us how we can help
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg dark:text-slate-300">
            Share a few details and the Smart Bin team will route your request
            to the right person.
          </p>
        </div>
      </section>

      <section className="grid gap-8 pb-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.75fr)]">
        <ContactForm />
        <div className="space-y-5">
          <div className="rounded-[2rem] border border-slate-200 bg-gradient-to-br from-blue-600 via-cyan-600 to-sky-700 p-6 text-white shadow-xl shadow-blue-600/15 sm:p-8">
            <h2 className="text-2xl font-bold">A simple way to get support</h2>
            <div className="mt-6 space-y-5">
              <div className="flex gap-3">
                <CheckCircle2
                  className="mt-0.5 shrink-0 text-cyan-100"
                  size={19}
                  aria-hidden="true"
                />
                <p className="text-sm leading-6 text-blue-50">
                  Describe your question, project, or issue in your own words.
                </p>
              </div>
              <div className="flex gap-3">
                <ShieldCheck
                  className="mt-0.5 shrink-0 text-cyan-100"
                  size={19}
                  aria-hidden="true"
                />
                <p className="text-sm leading-6 text-blue-50">
                  Your details are used only to respond to your request.
                </p>
              </div>
              <div className="flex gap-3">
                <Clock
                  className="mt-0.5 shrink-0 text-cyan-100"
                  size={19}
                  aria-hidden="true"
                />
                <p className="text-sm leading-6 text-blue-50">
                  We respond during business hours, Monday to Friday.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
