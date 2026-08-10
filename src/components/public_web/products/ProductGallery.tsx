import type { Product } from "../../../mock/products";

type ProductGalleryProps = {
  images: Product["images"];
};

export default function ProductGallery({ images }: ProductGalleryProps) {
  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-4xl bg-slate-100 dark:bg-slate-900">
        <img src={images[0]} alt="Main product" className="h-96 w-full object-cover" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {images.slice(1, 4).map((image) => (
          <div key={image} className="overflow-hidden rounded-3xl bg-slate-100 dark:bg-slate-900">
            <img src={image} alt="Product preview" className="h-28 w-full object-cover" />
          </div>
        ))}
      </div>
    </div>
  );
}
