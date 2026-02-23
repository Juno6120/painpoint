"use client";

import { memo } from "react";
import { Loader2 } from "lucide-react";

export const LoadingOverlay = memo(() => (
  <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white/60 dark:bg-black/60 backdrop-blur-[2px] animate-in fade-in duration-300">
    <div className="relative flex items-center justify-center">
      <div className="absolute h-20 w-20 animate-ping rounded-full bg-orange-500/20 opacity-75"></div>
      <div className="absolute h-14 w-14 animate-pulse rounded-full bg-orange-500/40"></div>
      <div className="relative rounded-full bg-orange-500 p-4 shadow-xl shadow-orange-500/40">
        <Loader2 className="animate-spin text-white" size={32} />
      </div>
    </div>
    <p className="mt-6 text-sm font-black uppercase tracking-[0.2em] text-orange-600 dark:text-orange-400 animate-pulse">
      Syncing...
    </p>
  </div>
));

LoadingOverlay.displayName = "LoadingOverlay";
