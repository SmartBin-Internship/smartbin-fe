import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Battery, ChevronDown, Gauge, Search } from "lucide-react";
import type { BinCard } from "../../../../types/bin";
import { binStatusBadge } from "../utils/maintenanceHelpers";

interface BinPickerDropdownProps {
  bins: BinCard[];
  value: string;
  onChange: (binId: string) => void;
}

export const BinPickerDropdown: React.FC<BinPickerDropdownProps> = ({
  bins,
  value,
  onChange,
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // Close the dropdown when clicking outside
  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setSearch("");
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  // Focus the search input when the dropdown opens
  useEffect(() => {
    if (open) {
      const id = window.setTimeout(() => searchRef.current?.focus(), 0);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  const selectedBin = bins.find((b) => b.id === value) || null;
  const normalizedSearch = search.trim().toLowerCase();
  const filteredBins =
    normalizedSearch.length === 0
      ? bins
      : bins.filter((b) =>
          [b.name, b.location, b.district || ""].some((v) =>
            v.toLowerCase().includes(normalizedSearch),
          ),
        );

  const pickBin = (bin: BinCard) => {
    onChange(bin.id);
    setOpen(false);
    setSearch("");
    setActiveIndex(-1);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filteredBins.length === 0) return;
      setActiveIndex((i) => (i < 0 ? 0 : (i + 1) % filteredBins.length));
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filteredBins.length === 0) return;
      setActiveIndex((i) => (i <= 0 ? filteredBins.length - 1 : i - 1));
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && activeIndex < filteredBins.length) {
        pickBin(filteredBins[activeIndex]);
      } else if (filteredBins.length === 1) {
        pickBin(filteredBins[0]);
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      setSearch("");
      setActiveIndex(-1);
    }
  };

  return (
    <div ref={dropdownRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-left text-sm outline-none transition hover:border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
      >
        <span className="flex min-w-0 flex-1 flex-col">
          {selectedBin ? (
            <>
              <span className="truncate font-semibold text-slate-800 dark:text-slate-100">
                {selectedBin.name}
              </span>
              <span className="truncate text-xs text-slate-500 dark:text-slate-400">
                {selectedBin.location}
              </span>
            </>
          ) : (
            <span className="text-slate-400">
              {t("maintenance.form.selectBin")}
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-600 dark:bg-[#1E293B]">
          <div className="border-b border-slate-100 p-2 dark:border-slate-700">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setActiveIndex(-1);
                }}
                onKeyDown={onKeyDown}
                placeholder={t("common.search", {
                  defaultValue: "Search…",
                })}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs text-slate-700 outline-none transition focus:border-emerald-500 focus:bg-white dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>
          <div className="max-h-56 overflow-y-auto p-1.5">
            {filteredBins.length === 0 ? (
              <p className="m-0 px-3 py-4 text-center text-xs text-slate-500">
                {t("common.noResults", {
                  defaultValue: "No results",
                  query: search,
                })}
              </p>
            ) : (
              filteredBins.map((b, i) => {
                const isActive = activeIndex === i;
                const isSelected = value === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => pickBin(b)}
                    onMouseEnter={() => setActiveIndex(i)}
                    className={`flex w-full cursor-pointer flex-col items-start rounded-lg border-none px-3 py-2 text-left transition ${
                      isActive
                        ? "bg-emerald-50 dark:bg-emerald-900/30"
                        : isSelected
                          ? "bg-slate-50 dark:bg-slate-800"
                          : "bg-transparent hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                      {b.name}
                    </span>
                    <span className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {b.location}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Selected bin status strip */}
      {selectedBin && (
        <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 text-[11px] dark:border-slate-700 dark:bg-slate-800/40">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${binStatusBadge(selectedBin.status).className}`}
          >
            {binStatusBadge(selectedBin.status).label}
          </span>
          {selectedBin.fill != null && (
            <span className="flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300">
              <Gauge className="h-3 w-3" />
              {selectedBin.fill}%
            </span>
          )}
          {selectedBin.battery != null && (
            <span className="flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300">
              <Battery className="h-3 w-3" />
              {selectedBin.battery}%
            </span>
          )}
        </div>
      )}

      {!value && (
        <p className="m-0 mt-1.5 text-[11px] text-amber-600 dark:text-amber-400">
          {t("maintenance.form.binRequired")}
        </p>
      )}
    </div>
  );
};
