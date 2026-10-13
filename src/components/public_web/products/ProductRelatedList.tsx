import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { Product } from "../../../types/cms";

type ProductRelatedListProps = {
  products: Product[];
};

export default function ProductRelatedList({
  products,
}: ProductRelatedListProps) {
  const { t } = useTranslation();
  return (
    <div className="rounded-4xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-950">
      <h3 className="text-xl font-semibold text-slate-950 dark:text-slate-100">
        {t("public.products.related")}
      </h3>
      <div className="mt-5 grid gap-4">
        {products.map((product) => (
          <Link
            key={product.id}
            to={`/products/${product.id}`}
            className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-900 transition hover:border-primary-500 hover:bg-primary-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold">{product.name}</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {product.capacity}
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {product.price}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
