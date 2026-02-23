"use client";

// Getting the essentials for my component: memo for performance, effect/callback hooks, my close icon, and Next.js Image.
import { memo, useEffect, useCallback } from "react";
import { X } from "lucide-react";
import Image from "next/image";

export const AboutModal = memo(({ onClose }: { onClose: () => void }) => {
  // I'm locking the body scroll here so the page doesn't move around while my modal is open.
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, []);

  // I want users to be able to hit Escape to close the modal, so I'm setting up that handler.
  const handleEsc = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose],
  );

  // Here's where I actually attach the Escape key listener to the window.
  useEffect(() => {
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [handleEsc]);

  return (
    // The main wrapper that centers everything on the screen with a high z-index.
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6"
    >
      {/* This is the blurry backdrop that fades in behind the modal. Clicking it closes everything. */}
      <div
        className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm animate-in fade-in duration-500"
        onClick={onClose}
      />

      {/* The actual modal box itself, styled to look sleek with some nice entry animations. */}
      <div
        className="
          relative w-full max-w-[360px] overflow-hidden
          bg-white dark:bg-zinc-900 
          border border-zinc-200 dark:border-zinc-800/50 
          rounded-[40px] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.3)]
          animate-in zoom-in-95 slide-in-from-bottom-8 duration-500 cubic-bezier(0.16, 1, 0.3, 1)
        "
      >
        {/* I added these blurry color blobs in the corners for a cool artistic touch. */}
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-orange-500/10 rounded-full blur-[80px] pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-zinc-500/5 rounded-full blur-[80px] pointer-events-none" />

        {/* The close button tucked in the top right, it rotates slightly when hovered. */}
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-6 right-6 z-10 p-2.5 rounded-full 
                     bg-zinc-100 dark:bg-zinc-800/50 text-zinc-500 
                     hover:text-zinc-900 dark:hover:text-white 
                     hover:scale-110 active:scale-95
                     transition-all duration-200 group"
        >
          <X size={16} className="transition-transform group-hover:rotate-90" />
        </button>

        {/* The main content container where my picture and info live. */}
        <div className="relative px-8 pt-12 pb-10 flex flex-col items-center text-center">
          {/* My profile picture section with a glowing ring effect on hover. */}
          <div className="relative group mb-6">
            <div className="absolute -inset-1.5 bg-gradient-to-tr from-orange-500 to-orange-200 rounded-full opacity-20 group-hover:opacity-40 blur-md transition-opacity duration-500" />

            <div className="relative h-24 w-24 rounded-full p-1 bg-gradient-to-tr from-orange-500 to-orange-300">
              <div className="relative h-full w-full rounded-full overflow-hidden bg-zinc-100 dark:bg-zinc-800 ring-2 ring-white dark:ring-zinc-900">
                <Image
                  src="/lonavatar.png"
                  alt="Lon"
                  fill
                  sizes="96px"
                  priority
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
            </div>
          </div>

          {/* My name and little developer badge. */}
          <div className="space-y-1.5 mb-6">
            <h3
              id="modal-title"
              className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100"
            >
              Lon
            </h3>
            <div className="inline-flex px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20">
              <p className="text-orange-600 dark:text-orange-500 font-bold text-[10px] uppercase tracking-[0.15em]">
                The Developer
              </p>
            </div>
          </div>

          {/* A quick little blurb about me and what I do. */}
          <p className="text-zinc-600 dark:text-zinc-400 text-[15px] leading-relaxed">
            Hi, I’m Lon! I’m a full-stack developer on a mission to build web
            apps that are{" "}
            <span className="text-zinc-950 dark:text-zinc-100 font-semibold">
              compact
            </span>
            ,{" "}
            <span className="text-zinc-950 dark:text-zinc-100 font-semibold">
              intuitive
            </span>
            , and{" "}
            <span className="text-zinc-950 dark:text-zinc-100 font-semibold">
              genuinely useful
            </span>
            . My development philosophy is simple:{" "}
            <span className="italic">"Almost bug-free! :D"</span>{" "}
            <span className="block mt-4 pl-4">
              Thanks for checking out my work!
            </span>
          </p>
        </div>
      </div>
    </div>
  );
});

AboutModal.displayName = "AboutModal";
