type ProductControlsProps = {
  query: string;
  onQueryChange: (value: string) => void;
  capacity: string;
  capacities: readonly string[];
  onCapacityChange: (value: string) => void;
  sortOrder: "newest" | "oldest";
  onSortOrderChange: (value: "newest" | "oldest") => void;
  total: number;
};

const SORT_OPTIONS: { value: "newest" | "oldest"; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
];

export default function ProductControls({
  query,
  onQueryChange,
  capacity,
  capacities,
  onCapacityChange,
  sortOrder,
  onSortOrderChange,
  total,
}: ProductControlsProps) {
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-slate-200/80 bg-gradient-to-br from-white via-slate-50 to-cyan-50 p-6 text-slate-900 shadow-lg shadow-slate-200/60 dark:border-slate-700 dark:from-slate-900 dark:via-slate-800 dark:to-slate-700 dark:text-slate-100 dark:shadow-slate-950/40">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.15),_transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.12),_transparent_25%)]" />
      <div className="relative grid gap-3 sm:grid-cols-[1.4fr_0.9fr_auto]">
        {/* Search */}
        <label className="relative flex-1">
          <span className="sr-only">Search products</span>
          <svg
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-4.35-4.35M17 10a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search by name or ID"
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500  focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </label>

        {/* Capacity */}
        <label className="sm:w-48">
          <span className="sr-only">Product capacity</span>
          <select
            value={capacity}
            onChange={(event) => onCapacityChange(event.target.value)}
            className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500  focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {capacities.map((capacityOption) => (
              <option
                key={capacityOption}
                value={capacityOption}
                className="dark:bg-slate-950 dark:text-slate-100"
              >
                {capacityOption === "All" ? "All capacities" : capacityOption}
              </option>
            ))}
          </select>
        </label>

        {/* Sort — single toggle button */}
        <button
          type="button"
          onClick={() =>
            onSortOrderChange(sortOrder === "newest" ? "oldest" : "newest")
          }
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <svg
            className={`h-4 w-4 text-slate-400 transition-transform dark:text-slate-500 ${
              sortOrder === "oldest" ? "rotate-180" : ""
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 7h13M3 12h9M3 17h5M17 4v16m0 0l-4-4m4 4l4-4"
            />
          </svg>
          {SORT_OPTIONS.find((option) => option.value === sortOrder)?.label}
        </button>
      </div>

      <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
        {total} {total === 1 ? "product" : "products"}
      </p>
    </section>
  );
}
