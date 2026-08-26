import type { Product } from "../../../mock/products";

type ProductGalleryProps = {
  images: Product["images"];
};

export default function ProductGallery({ images }: ProductGalleryProps) {
  return (
    <div className="space-y-4">
      <div className="flex min-h-[28rem] items-center justify-center overflow-hidden rounded-4xl bg-gradient-to-br from-slate-50 via-white to-cyan-50 p-5 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 sm:min-h-[34rem]">
        <img
          src={images[0]}
          alt="Main product"
          className="max-h-[32rem] w-full object-contain"
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {images.slice(1, 4).map((image) => (
          <div
            key={image}
            className="flex h-28 items-center justify-center overflow-hidden rounded-3xl bg-slate-100 p-2 dark:bg-slate-900"
          >
            <img
              src={image}
              alt="Product preview"
              className="h-full w-full object-contain"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
