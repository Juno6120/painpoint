"use client";

// I'm pulling in React hooks for performance and lifecycle, plus a couple of icons for the UI.
import { memo, useEffect } from "react";
import { LogOut, X } from "lucide-react";

// I need these props so I know what to do when the user decides to stay or actually log out.
interface LogoutModalProps {
  onConfirm: () => void;
  onCancel: () => void;
}

export const LogoutModal = memo(({ onConfirm, onCancel }: LogoutModalProps) => {
  // I'm setting up a quick listener here so users can just hit Escape to back out of this modal.
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onCancel]);

  return (
    <>
      {/* This is my dark, blurry backdrop. Clicking it cancels the logout. */}
      <div
        className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 p-4"
        onClick={onCancel}
      >
        {/* Here's the main modal box. I stop the click event here so clicking inside doesn't close it accidentally. */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-8 rounded-3xl shadow-2xl max-w-sm w-full mx-4 text-center animate-in zoom-in-95 slide-in-from-bottom-4 duration-300"
        >
          {/* My standard close button tucked in the top right corner. */}
          <button
            onClick={onCancel}
            aria-label="Close modal"
            className="absolute top-6 right-6 z-10 p-2.5 rounded-full 
                     bg-zinc-100 dark:bg-zinc-800/50 text-zinc-500 
                     hover:text-zinc-900 dark:hover:text-white 
                     hover:scale-110 active:scale-95
                     transition-all duration-200 group"
          >
            <X
              size={16}
              className="transition-transform group-hover:rotate-90"
            />
          </button>

          {/* A big red badge to make it obvious what this modal is about. I nudged the icon a bit so it looks perfectly centered. */}
          <div className="h-20 w-20 bg-red-500 rounded-full mx-auto mb-4 flex items-center justify-center text-white shadow-xl shadow-red-500/20 relative">
            <LogOut size={32} className="ml-1" />
          </div>

          {/* Just some text with a little friendly guilt trip to make them second-guess leaving. */}
          <h3 className="text-2xl font-black text-zinc-900 dark:text-zinc-100 mb-1 tracking-tight">
            Leaving so soon?
          </h3>
          <p className="text-red-500 font-bold text-[11px] uppercase tracking-widest mb-8">
            Continue ignoring your pain points?
          </p>

          {/* My action buttons. I made the 'stay' button visually heavier to encourage them to stick around. */}
          <div className="flex flex-col gap-3">
            <button
              onClick={onCancel}
              className="w-full py-4 rounded-2xl font-bold bg-zinc-900 dark:bg-white text-white dark:text-black hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg"
            >
              No, let me stay
            </button>
            <button
              onClick={onConfirm}
              className="w-full py-3 rounded-2xl font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 active:scale-[0.98] transition-all"
            >
              Yes, log out
            </button>
          </div>
        </div>
      </div>
    </>
  );
});

LogoutModal.displayName = "LogoutModal";
