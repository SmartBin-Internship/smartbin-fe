import { Link } from "react-router-dom";

export default function ContactCTA() {
  return (
    <section className="pb-4">
      <div className="rounded-4xl bg-linear-to-br from-blue-600 via-cyan-600 to-sky-700 px-6 py-12 text-center text-white shadow-2xl shadow-blue-600/20 sm:px-10">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Ready to Get Started?
        </h2>

        <p className="mx-auto mt-4 max-w-2xl text-lg leading-8 text-blue-100">
          Contact us today to learn how Smart Bin can transform your waste
          management operations.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/products"
            className="inline-flex items-center rounded-full bg-white px-7 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
          >
            View Our Products
          </Link>
        </div>
      </div>
    </section>
  );
}
