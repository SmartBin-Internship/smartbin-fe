import { useTranslation } from "react-i18next";
import type { Product } from "../../../types/cms";

type ProductSpecificationsProps = {
  product: Product;
};

export default function ProductSpecifications({
  product,
}: ProductSpecificationsProps) {
  const { t } = useTranslation();
  return (
    <div className="rounded-4xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-900">
      <h3 className="text-xl font-semibold text-slate-950 dark:text-slate-100">
        {t("public.products.specifications")}
      </h3>
      <dl className="mt-5 space-y-4 text-sm text-slate-600 dark:text-slate-300">
        {Object.entries(product.specifications).map(([key, value]) => (
          <div key={key} className="grid gap-2 sm:grid-cols-[0.8fr_1.2fr]">
            <dt className="font-semibold text-slate-900 dark:text-slate-100">
              {key}
            </dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
