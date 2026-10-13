import axios from "axios";
import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { cmsService } from "../../../../services/cms.service";
import { useAsync } from "../../../../hooks/useAsync";
import { usePublicLang } from "../../../../hooks/usePublicLang";
import ProductGallery from "../../../../components/public_web/products/ProductGallery";
import ProductDetailSummary from "../../../../components/public_web/products/ProductDetailSummary";
import ProductSpecifications from "../../../../components/public_web/products/ProductSpecifications";

export function ProductDetail() {
  const { t } = useTranslation();
  const lang = usePublicLang();
  const { id } = useParams();
  const location = useLocation();

  const {
    data: product,
    loading,
    error,
    reload,
  } = useAsync(
    (signal) => cmsService.getProduct(id ?? "", signal, lang),
    [id, lang],
  );

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="h-4 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div className="h-136 animate-pulse rounded-4xl bg-slate-100 dark:bg-slate-900" />
          <div className="h-96 animate-pulse rounded-4xl bg-slate-100 dark:bg-slate-900" />
        </div>
      </div>
    );
  }

  // Only a confirmed 404 means the product is gone — send those to the list.
  // Transient failures (timeout, offline, CORS, 5xx) keep the deep link and
  // offer an in-place retry so the page recovers when the outage clears.
  const isNotFound =
    axios.isAxiosError(error) && error.response?.status === 404;

  if (isNotFound) {
    return <Navigate to="/products" replace />;
  }

  if (error) {
    return (
      <div className="space-y-8">
        <Link
          to={`/products${location.search}`}
          className="text-sm font-medium text-slate-500 transition hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"
        >
          {t("public.products.backToProducts")}
        </Link>

        <div className="rounded-4xl border border-dashed border-rose-300 bg-rose-50 p-12 text-center text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
          <p className="text-lg font-semibold">
            {t("public.products.loadOneError")}
          </p>
          <p className="mt-2 text-sm">{t("public.common.checkConnection")}</p>
          <button
            type="button"
            onClick={reload}
            className="mt-6 inline-flex items-center rounded-full border border-rose-300 bg-white px-5 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-100 dark:border-rose-700 dark:bg-rose-950 dark:text-rose-200 dark:hover:bg-rose-900"
          >
            {t("public.common.tryAgain")}
          </button>
        </div>
      </div>
    );
  }

  if (!product) {
    return <Navigate to="/products" replace />;
  }

  return (
    <div className="space-y-8">
      <Link
        to={`/products${location.search}`}
        className="text-sm font-medium text-slate-500 transition hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"
      >
        {t("public.products.backToProducts")}
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        {/* Left column — scrolls: gallery, description, features/benefits, applications */}
        <div className="space-y-8">
          <ProductGallery images={product.images} />

          <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
            <div className="space-y-3">
              <h2 className="text-xl font-semibold text-slate-950 dark:text-slate-100">
                {t("public.products.description")}
              </h2>
              <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                {product.description}
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-3">
                <h3 className="text-base font-semibold text-slate-950 dark:text-slate-100">
                  {t("public.products.features")}
                </h3>
                <ul className="grid gap-2 text-sm text-slate-600 dark:text-slate-300">
                  {product.features.map((feature) => (
                    <li
                      key={feature}
                      className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900"
                    >
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-base font-semibold text-slate-950 dark:text-slate-100">
                  {t("public.products.benefits")}
                </h3>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {product.benefits.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 dark:bg-slate-900"
                    >
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary-600" />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
            <h3 className="text-base font-semibold text-slate-950 dark:text-slate-100">
              {t("public.products.applications")}
            </h3>
            <ul className="grid gap-2 text-sm text-slate-600 dark:text-slate-300 sm:grid-cols-2">
              {product.applications.map((application) => (
                <li
                  key={application}
                  className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900"
                >
                  {application}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right column — sticky: summary, specs, related products */}
        <div className="space-y-6 lg:sticky lg:top-20">
          <ProductDetailSummary product={product} />
          <ProductSpecifications product={product} />
          {/* <ProductRelatedList products={relatedProducts} /> */}
        </div>
      </div>
    </div>
  );
}
