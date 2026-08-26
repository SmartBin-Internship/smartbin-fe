import ProductCard from "./ProductCard";
import type { Product } from "../../../mock/products";

type ProductListProps = {
  products: Product[];
  productSearch?: string;
};

export default function ProductList({
  products,
  productSearch,
}: ProductListProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          search={productSearch}
        />
      ))}
    </div>
  );
}
