import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link as RouterLink } from "react-router-dom";

import banner from "../../../assets/images/banner.jpg";
import banner2 from "../../../assets/images/banner2.jpg";
import banner3 from "../../../assets/images/banner3.jpg";
import { useAsync } from "../../../hooks/useAsync";
import { publicStatsService } from "../../../services/public-stats.service";

/** Shown until the CMS hero section supplies its own `slides`. */
const FALLBACK_SLIDES = [banner, banner2, banner3];

/**
 * Placeholder shown while the stats request is in flight or after it fails.
 * A dash rather than an invented figure: these tiles claim to be live platform
 * numbers, so showing a plausible-looking constant when we have none would
 * misrepresent the deployment. Matches the admin preview's own fallback.
 */
const STAT_PLACEHOLDER = "—";

/** Kilograms below 1 t, tonnes (one decimal) from there up. */
function formatWaste(kg: number): string {
  return kg >= 1000
    ? `${(kg / 1000).toLocaleString(undefined, { maximumFractionDigits: 1 })} t`
    : `${Math.round(kg).toLocaleString()} kg`;
}
type BannerProps = {
  eyebrow?: string;
  heading?: string;
  body?: string;
  /** Carousel image URLs from the CMS hero's `slides` field. */
  slides?: string[];
};

const DEFAULT_EYEBROW = "Smart Bin Management";
const DEFAULT_HEADING = "Cleaner, smarter flows.";
const DEFAULT_BODY =
  "Smart Bin connects every collection point with live monitoring, predictive insights, and efficient service planning for modern cities.";

export default function Banner({
  eyebrow,
  heading,
  body,
  slides: cmsSlides,
}: BannerProps) {
  // A CMS field the admin left empty arrives as "", so fall back on blanks as
  // well as on the props being absent entirely.
  const eyebrowText = eyebrow?.trim() || DEFAULT_EYEBROW;
  const headingText = heading?.trim() || DEFAULT_HEADING;
  const bodyText = body?.trim() || DEFAULT_BODY;
  const slides =
    cmsSlides && cmsSlides.length > 0 ? cmsSlides : FALLBACK_SLIDES;

  /*
   * Registered bins and collected waste come from the same `getPlatformStats`
   * aggregation the admin Reports page reads, via `/public/stats`. `useAsync`
   * surfaces a failed request as `data: null`, which is exactly the placeholder
   * case — a visitor should never be told there are 0 bins because the API
   * blipped. The alerting tile is a product claim, not a measurement, so it is
   * static.
   */
  const { data: platformStats } = useAsync(
    (signal) => publicStatsService.getPublicStats(signal),
    [],
  );

  // Each field is validated (or `null`) by the service, so one missing value
  // only blanks its own tile.
  const registeredBins = platformStats?.registeredBins ?? null;
  const wasteCollectedKg = platformStats?.wasteCollectedKg ?? null;

  const statTiles = [
    {
      label: "Smart bins registered",
      value:
        registeredBins == null
          ? STAT_PLACEHOLDER
          : registeredBins.toLocaleString(),
    },
    {
      label: "Waste collected (last 30 days)",
      value:
        wasteCollectedKg == null
          ? STAT_PLACEHOLDER
          : formatWaste(wasteCollectedKg),
    },
    { label: "Real-time bin alerts", value: "24/7" },
  ];

  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  /*
   * The slide list changes underneath us once the CMS hero section loads — the
   * fallback images render first, then however many `slides` the admin picked.
   * Wrapping here keeps a `current` set against the longer list from pointing
   * past the end of a shorter one (which would show no slide at all).
   */
  const activeSlide = current % slides.length;

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);

    const handleMotionChange = () =>
      setPrefersReducedMotion(mediaQuery.matches);
    mediaQuery.addEventListener("change", handleMotionChange);

    return () => mediaQuery.removeEventListener("change", handleMotionChange);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || isPaused) {
      return;
    }

    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 10000);

    return () => clearInterval(timer);
  }, [prefersReducedMotion, isPaused, slides.length]);

  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-slate-900/60 shadow-sm">
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(96,165,250,0.35),rgba(56,189,248,0.28),rgba(219,234,254,0.54))]" />
      <div className="relative z-10 mx-auto max-w-7xl px-6 py-8 lg:px-8 lg:py-10">
        <div className="relative overflow-hidden rounded-[1.75rem] border border-white/15">
          <div className="relative min-h-125 overflow-hidden bg-slate-950">
            {slides.map((src, index) => (
              <img
                key={`${src}-${index}`}
                src={src}
                alt="Smart city and Smart Bin technology"
                aria-hidden={index !== activeSlide}
                className={`absolute inset-0 h-full w-full object-cover transition-all duration-1000 ease-in-out ${
                  index === activeSlide ? "opacity-100" : "opacity-0"
                }`}
              />
            ))}
            <div className="absolute inset-0 bg-linear-to-r from-slate-950/70 via-slate-950/30 to-slate-900/10" />

            <div className="relative flex items-center pb-16 pt-8 sm:pb-20 sm:pt-10 lg:pb-24 lg:pt-12">
              <div className="max-w-2xl px-8 py-4 sm:px-10 sm:py-6 lg:px-14 lg:py-8">
                <p className="text-sm font-semibold uppercase tracking-[0.35em] text-blue-200">
                  {eyebrowText}
                </p>
                <h1 className="mt-4 max-w-xl text-4xl font-black leading-[0.95] tracking-tight text-white sm:text-5xl lg:text-6xl">
                  {headingText}
                </h1>
                <p className="mt-5 max-w-lg text-base leading-7 text-slate-200 sm:text-lg">
                  {bodyText}
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <RouterLink
                    to="/products"
                    className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    Explore Solutions <ArrowRight size={16} />
                  </RouterLink>
                  <RouterLink
                    to="/live-map"
                    className="inline-flex items-center rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
                  >
                    View Live Map
                  </RouterLink>
                </div>
              </div>
            </div>

            {/* A hero with one CMS slide has nothing to page between. */}
            <div
              className={`absolute bottom-4 left-1/2 -translate-x-1/2 gap-2 ${
                slides.length > 1 ? "flex" : "hidden"
              }`}
            >
              {slides.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => {
                    setCurrent(index);
                    setIsPaused(true);
                  }}
                  className={`h-2 rounded-full transition-all ${
                    index === activeSlide
                      ? "w-6 bg-white"
                      : "w-2 bg-white/60 hover:bg-white/80"
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {statTiles.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/15 bg-slate-950/30 p-4 text-white shadow-sm backdrop-blur-sm"
            >
              <p className="text-2xl font-semibold text-white">{item.value}</p>
              <p className="mt-1 text-sm text-slate-200">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
