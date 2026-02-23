"use client";

// I'm importing my standard React hooks, some UI icons, and the confetti library for that sweet success animation.
import { useEffect, useState } from "react";
import { Loader2, Zap, X, CheckCircle2 } from "lucide-react";
import confetti from "canvas-confetti";

// Here are the props I need. The 'count' prop is important so I can show whether they're eliminating one or multiple items.
interface EliminateModalProps {
  count: number;
  isLoading: boolean;
  eliminationNote: string;
  setEliminationNote: (note: string) => void;
  onConfirm: () => Promise<void> | void;
  onCancel: () => void;
}

export function EliminateModal({
  count,
  isLoading,
  eliminationNote,
  setEliminationNote,
  onConfirm,
  onCancel,
}: EliminateModalProps) {
  // I use this state to switch the UI from the form to the celebration screen once the elimination is done.
  const [isSuccess, setIsSuccess] = useState(false);

  // This is my main submit handler. It fires the confirmation prop, sets the success state, and kicks off the confetti!
  const handleConfirm = async () => {
    try {
      await onConfirm();
      setIsSuccess(true);

      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = {
        startVelocity: 30,
        spread: 360,
        ticks: 60,
        zIndex: 120,
      };

      const randomInRange = (min: number, max: number) =>
        Math.random() * (max - min) + min;

      const interval: any = setInterval(function () {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
        });
        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
        });
      }, 250);

      setTimeout(() => {
        onCancel();
      }, 2500);
    } catch (error) {
      console.error("Elimination failed", error);
    }
  };

  // I set up my Escape key listener here so users can back out, but I disable it if we're currently loading or showing success.
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoading && !isSuccess) onCancel();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onCancel, isLoading, isSuccess]);

  return (
    // My dark backdrop. Clicking it closes the modal, unless we're busy loading or celebrating.
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 p-4"
      onClick={() => !isLoading && !isSuccess && onCancel()}
    >
      {/* The main modal container. I stop click propagation here so the backdrop click handler doesn't fire. */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 rounded-[32px] shadow-2xl max-w-sm w-full mx-auto text-center animate-in zoom-in-95 slide-in-from-bottom-4 duration-300 max-h-[calc(100dvh-2rem)] overflow-y-auto"
      >
        {/* If the elimination was successful, I lay this success screen over the top of the form. */}
        {isSuccess && (
          <div className="absolute inset-0 z-20 bg-white dark:bg-zinc-900 flex flex-col items-center justify-center p-6 sm:p-8 animate-in fade-in zoom-in duration-300">
            <div className="h-16 w-16 sm:h-20 sm:w-20 bg-emerald-500 rounded-full mb-6 flex items-center justify-center text-white shadow-xl shadow-emerald-500/40 animate-bounce">
              <CheckCircle2 size={40} strokeWidth={3} />
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-100 mb-2 tracking-tight">
              Eliminated!
            </h3>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm sm:text-base font-medium">
              {count > 1 ? `${count} PainPoints` : "PainPoint"} successfully
              eliminated.
            </p>
          </div>
        )}

        {/* I hide the close button while things are loading or finishing up so the user doesn't interrupt the process. */}
        {!isLoading && !isSuccess && (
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
        )}

        {/* My cool little emerald zap icon for the top of the form. */}
        <div className="h-16 w-16 sm:h-20 sm:w-20 bg-emerald-500 rounded-full mx-auto mb-4 flex items-center justify-center text-white shadow-xl shadow-emerald-500/20 relative shrink-0">
          <Zap size={32} className="sm:w-10 sm:h-10" />
        </div>

        {/* I change the header text dynamically based on how many items we are dealing with. */}
        <h3 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-100 mb-1 tracking-tight">
          Eliminate {count > 1 ? `${count} PainPoints` : "PainPoint"}
        </h3>
        <p className="text-emerald-500 font-bold text-[10px] sm:text-[11px] uppercase tracking-widest mb-6">
          How did you eliminate {count > 1 ? `them` : `this`}?
        </p>

        {/* Here's where the user can leave an optional note about how they solved the problem. */}
        <div className="relative text-left">
          <textarea
            value={eliminationNote}
            onChange={(e) => setEliminationNote(e.target.value)}
            placeholder="e.g., Automated the process..."
            disabled={isLoading}
            className="w-full h-24 sm:h-28 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 mb-6 text-sm leading-relaxed resize-none transition-all placeholder:text-zinc-400 disabled:opacity-50"
          />
          <span className="absolute top-4 right-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest pointer-events-none">
            Optional
          </span>
        </div>

        {/* My action buttons. I disable them if the component is busy loading. */}
        <div className="flex flex-row gap-3">
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="flex-1 py-3 sm:py-4 rounded-2xl font-bold text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50 text-sm sm:text-base"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={isLoading}
            className="flex-[2] flex items-center justify-center gap-2 py-3 sm:py-4 rounded-2xl font-bold bg-emerald-500 text-white hover:bg-emerald-600 active:scale-[0.98] transition-all shadow-lg shadow-emerald-500/25 disabled:opacity-70 disabled:pointer-events-none text-sm sm:text-base"
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                <span>Eliminating...</span>
              </>
            ) : (
              "Confirm"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
