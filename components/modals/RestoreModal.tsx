"use client";

import { useEffect } from "react";
import { Loader2, RefreshCcw, X } from "lucide-react";

interface RestoreModalProps {
  isLoading: boolean;
  isSuccess?: boolean;
  count?: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export function RestoreModal({
  isLoading,
  isSuccess = false,
  count = 1,
  onConfirm,
  onCancel,
}: RestoreModalProps) {
  // Pluralization logic
  const isPlural = count > 1;
  const itemName = isPlural ? `${count} PainPoints` : "PainPoint";
  const itemReference = isPlural ? "these items" : "this item";

  // Smart Escape Key Listener (Disabled during loading)
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoading) onCancel();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onCancel, isLoading]);

  // Silent auto-close effect upon success
  useEffect(() => {
    if (isSuccess) {
      const timer = setTimeout(() => {
        onCancel();
      }, 300); // Slight delay so the UI doesn't vanish too abruptly
      return () => clearTimeout(timer);
    }
  }, [isSuccess, onCancel]);

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-zinc-950/40 backdrop-blur-md animate-in fade-in duration-300 p-4"
      onClick={() => !isLoading && onCancel()}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-8 rounded-[32px] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.25)] max-w-sm w-full mx-4 text-center animate-in zoom-in-95 slide-in-from-bottom-4 duration-300"
      >
        {/* Close Button - Hide when loading */}
        {!isLoading && (
          <button
            onClick={onCancel}
            className="absolute top-6 right-6 p-2 rounded-full 
                     bg-zinc-100 dark:bg-zinc-800/50 text-zinc-500 hover:text-zinc-900 dark:hover:text-white 
                     hover:scale-110 active:scale-95
                     transition-all duration-200 group"
          >
            <X
              size={20}
              className="transition-transform group-hover:rotate-90"
            />
          </button>
        )}

        {/* Badge: Orange for Restore */}
        <div className="h-20 w-20 rounded-full mx-auto mb-5 flex items-center justify-center text-white shadow-xl transition-colors duration-500 bg-orange-500 shadow-orange-500/20">
          <RefreshCcw size={36} strokeWidth={2.5} />
        </div>

        {/* Header */}
        <h3 className="text-2xl font-black text-zinc-900 dark:text-zinc-100 mb-1 tracking-tight">
          Restore {itemName}?
        </h3>

        <p className="font-bold text-[10px] uppercase tracking-widest mb-4 transition-colors text-orange-500">
          Move back to active list
        </p>

        {/* Description */}
        <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed px-2 mb-8">
          Are you sure you want to restore {itemReference}?{" "}
          {isPlural ? "They" : "It"} will be moved back to your active records
          immediately.
        </p>

        {/* Action Buttons */}
        <div className="flex gap-3 animate-in fade-in duration-300">
          <button
            onClick={onCancel}
            disabled={isLoading || isSuccess}
            className="flex-1 py-4 rounded-2xl font-bold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading || isSuccess}
            className="flex-[2] flex items-center justify-center gap-2 py-4 rounded-2xl font-bold bg-orange-500 text-white hover:bg-orange-600 active:scale-[0.98] transition-all shadow-lg shadow-orange-500/25 disabled:opacity-70 disabled:pointer-events-none"
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                <span>Working...</span>
              </>
            ) : (
              `Yes, Restore ${isPlural ? "Them" : "It"}`
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
