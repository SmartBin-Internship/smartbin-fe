import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { Product } from "../../../types/cms";

type ProductCardProps = {
  product: Product;
  search?: string;
};

export default function ProductCard({ product, search }: ProductCardProps) {
  const { t } = useTranslation();
  return (
    <Link to={`/products/${product.id}${search ?? ""}`} className="block">
      <article className="overflow-hidden rounded-4xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-700 dark:bg-slate-950">
        <div className="relative flex h-64 items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-white to-cyan-50 p-4 sm:h-72 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900">
          <img
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full object-contain"
          />
        </div>
        <div className="space-y-3 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.32em] text-sky-500 dark:text-cyan-400">
                {product.capacity}
              </p>
              <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-slate-100">
                {product.name}
              </h2>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {product.badge}
            </span>
          </div>

          <p className="text-sm leading-6 text-slate-600 dark:text-slate-400 line-clamp-3">
            {product.description}
          </p>

          <div className="flex flex-wrap gap-2">
            {product.features.slice(0, 2).map((feature) => (
              <span
                key={feature}
                className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700 dark:bg-slate-900 dark:text-slate-300"
              >
                {feature}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3 pt-3">
            <p className="text-base font-semibold text-slate-950 dark:text-slate-100">
              {product.price}
            </p>
            <span className="rounded-full bg-primary-600 px-4 py-2 text-sm font-semibold text-white transition group-hover:bg-primary-700">
              {t("public.products.viewDetail")}
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
