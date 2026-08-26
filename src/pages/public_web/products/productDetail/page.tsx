import { useMemo } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import { getProductById } from "../../../../mock/products";
import ProductGallery from "../../../../components/public_web/products/ProductGallery";
import ProductDetailSummary from "../../../../components/public_web/products/ProductDetailSummary";
import ProductSpecifications from "../../../../components/public_web/products/ProductSpecifications";
import ProductInquiryForm from "../../../../components/public_web/products/ProductInquiryForm";

export function ProductDetail() {
  const { id } = useParams();
  const location = useLocation();
  const product = useMemo(() => getProductById(id), [id]);

  if (!product) {
    return <Navigate to="/products" replace />;
  }

  return (
    <div className="space-y-8">
      <Link
        to={`/products${location.search}`}
        className="text-sm font-medium text-slate-500 transition hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"
      >
        ← Back to products
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        {/* Left column — scrolls: gallery, description, features/benefits, applications */}
        <div className="space-y-8">
          <ProductGallery images={product.images} />

          <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
            <div className="space-y-3">
              <h2 className="text-xl font-semibold text-slate-950 dark:text-slate-100">
                Product description
              </h2>
              <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                {product.description}
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-3">
                <h3 className="text-base font-semibold text-slate-950 dark:text-slate-100">
                  Features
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
                  Benefits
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
              Applications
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

        {/* Right column — sticky: summary, specs, inquiry form, related products */}
        <div className="space-y-6 lg:sticky lg:top-20">
          <ProductDetailSummary product={product} />
          <ProductSpecifications product={product} />
          <ProductInquiryForm productName={product.name} />
          {/* <ProductRelatedList products={relatedProducts} /> */}
        </div>
      </div>
    </div>
  );
}
