import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import {
  productCategories,
  products,
} from "../../../mock/products";
import ProductControls from "../../../components/public_web/products/ProductControls";
import ProductList from "../../../components/public_web/products/ProductList";

type ProductCategory = (typeof productCategories)[number];

function isProductCategory(
  value: string | null,
): value is ProductCategory {
  return (
    value !== null &&
    (productCategories as readonly string[]).includes(value)
  );
}

export function Products() {
  const [searchParams, setSearchParams] =
    useSearchParams();

  const query = searchParams.get("q") ?? "";

  /*
   * Validate category from URL.
   *
   * Invalid values such as ?category=Unknown
   * safely fall back to "All".
   */
  const categoryParam =
    searchParams.get("category");

  const category: ProductCategory =
    isProductCategory(categoryParam)
      ? categoryParam
      : "All";

  const sortOrder =
    searchParams.get("sort") === "oldest"
      ? "oldest"
      : "newest";

  const updateSearchParams = (
    updates: Partial<
      Record<
        "q" | "category" | "sort",
        string
      >
    >,
  ) => {
    const next =
      new URLSearchParams(searchParams);

    if (updates.q !== undefined) {
      next.set("q", updates.q);
    }

    if (updates.category !== undefined) {
      const validCategory: ProductCategory =
        isProductCategory(updates.category)
          ? updates.category
          : "All";

      next.set(
        "category",
        validCategory,
      );
    }

    if (updates.sort !== undefined) {
      next.set(
        "sort",
        updates.sort,
      );
    }

    /*
     * Remove default values from URL.
     */
    if (next.get("q") === "") {
      next.delete("q");
    }

    if (
      next.get("category") === "All"
    ) {
      next.delete("category");
    }

    if (
      next.get("sort") === "newest"
    ) {
      next.delete("sort");
    }

    setSearchParams(next, {
      replace: true,
    });
  };

  const filteredProducts =
    useMemo(() => {
      const normalizedQuery = query
        .toLowerCase()
        .trim();

      return [...products]
        .filter((product) => {
          const matchesCategory =
            category === "All" ||
            product.category ===
              category;

          const matchesQuery =
            normalizedQuery === "" ||
            product.name
              .toLowerCase()
              .includes(
                normalizedQuery,
              ) ||
            product.id
              .toLowerCase()
              .includes(
                normalizedQuery,
              );

          return (
            matchesCategory &&
            matchesQuery
          );
        })
        .sort((a, b) => {
          const aValue =
            new Date(
              a.releaseDate,
            ).getTime();

          const bValue =
            new Date(
              b.releaseDate,
            ).getTime();

          return sortOrder ===
            "newest"
            ? bValue - aValue
            : aValue - bValue;
        });
    }, [
      category,
      query,
      sortOrder,
    ]);

  const currentSearch =
    searchParams.toString()
      ? `?${searchParams.toString()}`
      : "";

  return (
    <div className="space-y-10">
      <ProductControls
        query={query}
        onQueryChange={(value) =>
          updateSearchParams({
            q: value,
          })
        }
        category={category}
        categories={
          productCategories
        }
        onCategoryChange={(
          value,
        ) =>
          updateSearchParams({
            category: value,
          })
        }
        sortOrder={sortOrder}
        onSortOrderChange={(
          value,
        ) =>
          updateSearchParams({
            sort: value,
          })
        }
        total={
          filteredProducts.length
        }
      />

      <section className="space-y-6">
        {filteredProducts.length >
        0 ? (
          <ProductList
            products={
              filteredProducts
            }
            productSearch={
              currentSearch
            }
          />
        ) : (
          <div className="rounded-4xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
            <p className="text-lg font-semibold">
              No products found
            </p>

            <p className="mt-2 text-sm">
              Try another search
              term or select a
              different category.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}