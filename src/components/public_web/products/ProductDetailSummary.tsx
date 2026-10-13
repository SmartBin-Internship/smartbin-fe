import { useTranslation } from "react-i18next";
import type { Product } from "../../../types/cms";

type ProductDetailSummaryProps = {
  product: Product;
};

export default function ProductDetailSummary({
  product,
}: ProductDetailSummaryProps) {
  const { t } = useTranslation();
  return (
    <div className="space-y-6 rounded-4xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-950">
      <div className="flex flex-col gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.32em] text-sky-500 dark:text-cyan-400">
            {product.capacity}
          </p>
          <h1 className="mt-3 text-4xl font-bold text-slate-950 dark:text-slate-100">
            {product.name}
          </h1>
          <p className="mt-3 text-lg leading-8 text-slate-600 dark:text-slate-400">
            {product.tagline}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-4xl bg-slate-50 p-5 dark:bg-slate-900">
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500 dark:text-slate-400">
              {t("public.products.price")}
            </p>
            <p className="mt-3 text-3xl font-semibold text-slate-950 dark:text-slate-100">
              {product.price}
            </p>
          </div>
          <div className="rounded-4xl bg-slate-50 p-5 dark:bg-slate-900">
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500 dark:text-slate-400">
              {t("public.products.release")}
            </p>
            <p className="mt-3 text-lg text-slate-700 dark:text-slate-300">
              {product.releaseDate || "—"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
