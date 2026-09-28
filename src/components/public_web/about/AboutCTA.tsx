import { ArrowRight, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

type AboutCTAProps = {
  heading?: string;
  body?: string;
};

const DEFAULT_HEADING = "See SmartBin in action";
const DEFAULT_BODY =
  "Check live bin status across the network, or talk to our team about bringing SmartBin to your city or organization.";

/** Closing banner. The copy is CMS-editable; the two buttons are fixed navigation. */
export default function AboutCTA({
  heading = DEFAULT_HEADING,
  body = DEFAULT_BODY,
}: AboutCTAProps) {
  return (
    <section className="pt-20" aria-labelledby="about-cta-heading">
      <div className="relative overflow-hidden rounded-4xl bg-linear-to-br from-cyan-600 to-emerald-600 p-8 text-white shadow-xl shadow-cyan-900/20 sm:p-10 lg:p-12 dark:from-cyan-700 dark:to-emerald-700">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_45%)]" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2
              id="about-cta-heading"
              className="text-3xl font-bold tracking-tight sm:text-4xl"
            >
              {heading}
            </h2>
            <p className="mt-4 whitespace-pre-line text-base leading-7 text-cyan-50">
              {body}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              to="/live-map"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-cyan-800 transition hover:bg-cyan-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <MapPin size={16} aria-hidden="true" /> View live map
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-white/50 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Contact us <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
