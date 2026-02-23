"use client";

import { useEffect } from "react";
import { Loader2, AlertTriangle, X } from "lucide-react";

interface PermanentDeleteModalProps {
  count: number; // Added count prop for dynamic messaging
  isLoading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function PermanentDeleteModal({
  count,
  isLoading,
  onConfirm,
  onCancel,
}: PermanentDeleteModalProps) {
  // Smart Escape Key Listener (Disabled during loading)
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoading) onCancel();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onCancel, isLoading]);

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-zinc-950/40 backdrop-blur-md animate-in fade-in duration-300 p-4"
      onClick={() => !isLoading && onCancel()} // Backdrop click
    >
      <div
        onClick={(e) => e.stopPropagation()} // Prevent inside clicks from closing
        className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 rounded-[32px] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.25)] max-w-sm w-full mx-auto text-center animate-in zoom-in-95 slide-in-from-bottom-4 duration-300 max-h-[calc(100dvh-2rem)] overflow-y-auto"
      >
        {/* Close Button - Responsive positioning */}
        {!isLoading && (
          <button
            onClick={onCancel}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 p-2 rounded-full 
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

        {/* Red Alert Badge - Scaled for mobile */}
        <div className="h-16 w-16 sm:h-20 sm:w-20 bg-red-500 rounded-full mx-auto mb-5 flex items-center justify-center text-white shadow-xl shadow-red-500/20 shrink-0">
          <AlertTriangle
            size={32}
            className="sm:w-9 sm:h-9"
            strokeWidth={2.5}
          />
        </div>

        <h3 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-100 mb-1 tracking-tight">
          Delete Forever?
        </h3>
        <p className="text-red-500 font-bold text-[10px] uppercase tracking-widest mb-4">
          This cannot be undone
        </p>

        {/* Dynamic Message */}
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-8 leading-relaxed px-2">
          {count > 1 ? (
            <>
              Are you sure you want to permanently delete these{" "}
              <strong>{count}</strong> eliminated PainPoints? They will be
              removed from your records forever.
            </>
          ) : (
            <>
              Are you sure you want to permanently delete this eliminated
              PainPoint? It will be removed from your records forever.
            </>
          )}
        </p>

        {/* Action Buttons - Adaptive layout */}
        <div className="flex flex-row gap-3">
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="flex-1 py-3 sm:py-4 rounded-2xl font-bold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50 text-sm sm:text-base"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="flex-[2] flex items-center justify-center gap-2 py-3 sm:py-4 rounded-2xl font-bold bg-red-500 text-white hover:bg-red-600 active:scale-[0.98] transition-all shadow-lg shadow-red-500/25 disabled:opacity-70 disabled:pointer-events-none text-sm sm:text-base"
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                <span>Deleting...</span>
              </>
            ) : (
              "Yes, Delete It"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
