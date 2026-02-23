"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { Search, X, Filter, Zap, ChevronDown, ArrowDownUp } from "lucide-react";
import { CATEGORIES } from "@/constants";

interface FilterSelectProps {
  value: string | string[];
  onChange: (val: any) => void;
  options: any[];
  disabled?: boolean;
  placeholder: string;
  isMulti?: boolean;
}

export function FilterSelect({
  value,
  onChange,
  options,
  disabled = false,
  placeholder,
  isMulti = false,
}: FilterSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 0 });

  const triggerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const updatePosition = useCallback(() => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const dropdownWidth = Math.max(140, rect.width);
      const maxLeft =
        typeof window !== "undefined"
          ? window.innerWidth - dropdownWidth - 8
          : rect.left;
      const safeLeft = Math.min(rect.left, maxLeft);

      setCoords({
        top: rect.bottom + 6,
        left: safeLeft,
        width: dropdownWidth,
      });
    }
  }, []);

  const handleToggle = () => {
    if (disabled) return;
    if (!isOpen) {
      updatePosition();
    }
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    let rafId: number;
    const handleScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        updatePosition();
      });
    };

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      window.addEventListener("scroll", handleScroll, true);
      window.addEventListener("resize", updatePosition);
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", updatePosition);
      document.removeEventListener("mousedown", handleClickOutside);
      cancelAnimationFrame(rafId);
    };
  }, [isOpen, updatePosition]);

  // Handle Display Value
  let displayValue = placeholder;
  if (isMulti) {
    const currentVals = Array.isArray(value) ? value : value ? [value] : [];
    if (currentVals.length === 0) {
      displayValue = placeholder;
    } else if (currentVals.length === 1) {
      const selectedOption = options.find(
        (opt: any) => (opt.id || opt) === currentVals[0],
      );
      displayValue = selectedOption
        ? selectedOption.label || selectedOption
        : placeholder;
    } else {
      displayValue = `${currentVals.length} Selected`;
    }
  } else {
    const selectedOption = options.find(
      (opt: any) => (opt.id || opt) === value,
    );
    displayValue = selectedOption
      ? selectedOption.label || selectedOption
      : placeholder;
  }

  return (
    <div className="relative group/select shrink-0" ref={triggerRef}>
      <button
        type="button"
        onClick={handleToggle}
        disabled={disabled}
        className={`relative w-full text-left bg-zinc-100 dark:bg-zinc-800/50 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-[11px] font-bold uppercase tracking-tight rounded-full pl-3 pr-7 py-1.5 outline-none cursor-pointer disabled:opacity-40 transition-all border ${
          isOpen
            ? "border-orange-500/50 ring-2 ring-orange-500/20 bg-zinc-200 dark:bg-zinc-800"
            : "border-transparent"
        }`}
      >
        <span className="block truncate">{displayValue}</span>
        <ChevronDown
          size={12}
          className={`absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none transition-transform duration-300 ${
            isOpen ? "rotate-180 text-orange-500" : "text-zinc-500"
          }`}
        />
      </button>

      {mounted &&
        createPortal(
          <div
            ref={dropdownRef}
            style={{
              position: "fixed",
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              minWidth: `${coords.width}px`,
              zIndex: 9999,
            }}
            className={`origin-top-left transform rounded-xl border border-zinc-200 bg-white/95 backdrop-blur-md p-1.5 shadow-xl shadow-zinc-200/30 transition duration-200 ease-out dark:border-zinc-700 dark:bg-zinc-800/95 dark:shadow-none ${
              isOpen
                ? "scale-100 opacity-100 pointer-events-auto translate-y-0"
                : "scale-95 opacity-0 pointer-events-none -translate-y-2"
            }`}
          >
            <div className="flex flex-col gap-0.5">
              {options.map((opt: any) => {
                const optValue = opt.id || opt;
                const optLabel = opt.label || opt;

                const isSelected = isMulti
                  ? Array.isArray(value)
                    ? value.includes(optValue)
                    : value === optValue
                  : value === optValue;

                return (
                  <button
                    key={optValue}
                    onClick={() => {
                      if (isMulti) {
                        const currentVals = Array.isArray(value)
                          ? value
                          : value
                            ? [value]
                            : [];

                        // MUTUALLY EXCLUSIVE LOGIC
                        if (optValue === "all") {
                          // If clicking "all", clear everything else. Toggle to empty if it's already just "all".
                          if (
                            currentVals.length === 1 &&
                            currentVals[0] === "all"
                          ) {
                            onChange([]);
                          } else {
                            onChange(["all"]);
                          }
                        } else {
                          // If clicking anything else, remove "all" from the current selection first
                          let newVals = currentVals.filter(
                            (v: string) => v !== "all",
                          );

                          // Then toggle the clicked option normally
                          if (newVals.includes(optValue)) {
                            newVals = newVals.filter(
                              (v: string) => v !== optValue,
                            );
                          } else {
                            newVals = [...newVals, optValue];
                          }
                          onChange(newVals);
                        }
                      } else {
                        onChange(optValue);
                        setIsOpen(false);
                      }
                    }}
                    className={`w-full text-left px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-tight rounded-md transition-colors duration-150 ${
                      isSelected
                        ? "bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400"
                        : "text-zinc-600 dark:text-zinc-400 hover:bg-orange-50 hover:text-orange-500 dark:hover:bg-orange-500/10 dark:hover:text-orange-400"
                    }`}
                  >
                    {optLabel}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

interface FilterBarProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  filterCategory: string | string[];
  setFilterCategory: (c: any) => void;
  filterSeverity: string | string[];
  setFilterSeverity: (s: any) => void;
  filterDate: string | string[];
  setFilterDate: (d: any) => void;
  isFiltered: boolean;
  onReset: () => void;
  sortBy: string | string[];
  setSortBy: (s: any) => void;
  isSelectionMode: boolean;
  onToggleSelectionMode: () => void;
  selectedCount: number;
  onBulkEliminate: () => void;
  onSelectAll: () => void;
}

export function FilterBar({
  searchQuery,
  setSearchQuery,
  filterCategory,
  setFilterCategory,
  filterSeverity,
  setFilterSeverity,
  filterDate,
  setFilterDate,
  isFiltered,
  onReset,
  sortBy,
  setSortBy,
  isSelectionMode,
  onToggleSelectionMode,
  selectedCount,
  onBulkEliminate,
  onSelectAll,
}: FilterBarProps) {
  return (
    <div className="sticky top-6 z-30 mb-8 w-full max-w-7xl mx-auto">
      <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-lg shadow-zinc-200/20 dark:shadow-none overflow-hidden transition-all duration-300 focus-within:ring-2 focus-within:ring-orange-500/20 focus-within:border-orange-500/50">
        {/* TOP: Search Input */}
        <div className="relative flex items-center group">
          <Search
            size={18}
            className="absolute left-4 text-zinc-400 group-focus-within:text-orange-500 transition-colors"
          />
          <input
            type="text"
            placeholder="Search PainPoints..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent py-4 pl-12 pr-12 text-sm font-medium text-zinc-900 dark:text-white placeholder:text-zinc-500 focus:outline-none"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-4 p-1 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 transition-all"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* BOTTOM: Controls */}
        <div className="flex flex-wrap items-center gap-2 p-2 border-t border-zinc-100 dark:border-zinc-800/50 bg-zinc-50/30 dark:bg-zinc-900/30">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar flex-1 min-w-0 px-1">
            {/* HIDE Filter and Sort functions when isSelectionMode is active */}
            {!isSelectionMode ? (
              <>
                <Filter
                  size={14}
                  className="text-zinc-400 shrink-0 ml-1 mr-1"
                />

                <FilterSelect
                  isMulti
                  value={filterCategory}
                  onChange={setFilterCategory}
                  options={[
                    { id: "all", label: "All Categories" },
                    ...CATEGORIES,
                  ]}
                  placeholder="All Categories"
                />
                <FilterSelect
                  isMulti
                  value={filterSeverity}
                  onChange={setFilterSeverity}
                  options={[
                    { id: "all", label: "All Severities" },
                    "Critical",
                    "Medium",
                    "Low",
                  ]}
                  placeholder="Severity"
                />
                <FilterSelect
                  isMulti
                  value={filterDate}
                  onChange={setFilterDate}
                  options={[
                    { id: "all", label: "All Time Frames" },
                    "Today",
                    "Last 7 Days",
                    "Last 30 Days",
                  ]}
                  placeholder="Timeframe"
                />

                <div className="w-px h-4 bg-zinc-200 dark:bg-zinc-800 mx-1 shrink-0" />

                <ArrowDownUp
                  size={14}
                  className="text-zinc-400 shrink-0 ml-1 mr-1"
                />

                <FilterSelect
                  value={sortBy}
                  onChange={setSortBy}
                  disabled={isSelectionMode}
                  options={[
                    { id: "manual", label: "Manual" },
                    { id: "newest", label: "Newest to Oldest" },
                    { id: "oldest", label: "Oldest to Newest" },
                    { id: "most_severe", label: "Most to Least Severe" },
                    { id: "least_severe", label: "Least to Most Severe" },
                  ]}
                  placeholder="Sort"
                />

                {isFiltered && (
                  <button
                    onClick={onReset}
                    className="text-[10px] font-black uppercase tracking-widest text-orange-500 hover:text-orange-600 px-2 py-1 transition-colors"
                  >
                    Reset
                  </button>
                )}
              </>
            ) : (
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 ml-1">
                Select Your PainPoints
              </span>
            )}
          </div>

          {/* Actions - Always visible, but dynamic based on isSelectionMode */}
          <div className="flex items-center gap-2 ml-auto pl-2 border-l border-zinc-200 dark:border-zinc-800">
            {isSelectionMode && (
              <button
                onClick={onSelectAll}
                className="text-[11px] font-bold px-3 py-1.5 rounded-full transition-all border bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600 shadow-sm"
              >
                Select All
              </button>
            )}

            <button
              onClick={onToggleSelectionMode}
              className={`text-[11px] font-bold px-3 py-1.5 rounded-full transition-all border ${
                isSelectionMode
                  ? "bg-orange-500 text-white border-orange-500 shadow-sm"
                  : "bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600"
              }`}
            >
              {isSelectionMode ? "Cancel" : "Select"}
            </button>

            {isSelectionMode && selectedCount > 0 && (
              <button
                onClick={onBulkEliminate}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-all border border-zinc-200 dark:border-zinc-700 shadow-md animate-in slide-in-from-right-4 duration-200 group"
              >
                <Zap
                  size={12}
                  strokeWidth={3}
                  className="text-emerald-500 group-hover:scale-110 transition-transform"
                />
                <span className="text-zinc-700 dark:text-zinc-300">
                  ({selectedCount})
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
