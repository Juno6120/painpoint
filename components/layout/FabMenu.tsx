"use client";

// I'm importing everything I need for state management, icons, and Next.js image optimization.
import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { Bug, Info } from "lucide-react";

// I'm defining the props I expect to receive from the parent component here.
interface FabMenuProps {
  onReportBug: () => void;
  onAbout: () => void;
}

export default function FabMenu({ onReportBug, onAbout }: FabMenuProps) {
  // I'm setting up state to toggle the menu and a ref to track the component in the DOM.
  const [isFabOpen, setIsFabOpen] = useState(false);
  const fabRef = useRef<HTMLDivElement>(null);

  // I handle clicks outside my component here to close the menu automatically.
  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (fabRef.current && !fabRef.current.contains(event.target as Node)) {
      setIsFabOpen(false);
    }
  }, []);

  // I'm attaching my outside click listener to the document and cleaning it up later.
  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [handleClickOutside]);

  return (
    <>
      {/* This is my main container pinned to the bottom left of the screen. pointer-events-none so it never blocks taps when closed. */}
      <div
        ref={fabRef}
        className="fixed bottom-8 left-8 z-100 flex flex-col items-start gap-4 pointer-events-none"
      >
        {/* I keep my menu buttons inside here and animate them based on my state. pointer-events-auto restored so buttons are tappable when open. */}
        <div
          className={`
          flex flex-col gap-3 transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] pointer-events-auto
          ${isFabOpen ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-4 scale-95 pointer-events-none"}
        `}
        >
          {/* Clicking this triggers my bug report prop and closes the menu. */}
          <button
            onClick={() => {
              onReportBug();
              setIsFabOpen(false);
            }}
            className="
            flex items-center gap-3 
            bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md
            border border-zinc-200/50 dark:border-zinc-800/50 
            shadow-[0_8px_30px_rgb(0,0,0,0.12)] 
            rounded-2xl px-5 py-3.5 
            hover:bg-zinc-50 dark:hover:bg-zinc-800 
            hover:scale-105 active:scale-95 transition-all group
          "
          >
            <span className="text-sm font-bold text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">
              Report Bug
            </span>
            <div className="p-1.5 rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-500">
              <Bug size={18} strokeWidth={2.5} />
            </div>
          </button>

          {/* This one triggers my about prop and closes the menu too. */}
          <button
            onClick={() => {
              onAbout();
              setIsFabOpen(false);
            }}
            className="
            flex items-center gap-3 
            bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md
            border border-zinc-200/50 dark:border-zinc-800/50 
            shadow-[0_8px_30px_rgb(0,0,0,0.12)] 
            rounded-2xl px-5 py-3.5 
            hover:bg-zinc-50 dark:hover:bg-zinc-800 
            hover:scale-105 active:scale-95 transition-all group
          "
          >
            <span className="text-sm font-bold text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">
              About Developer
            </span>
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Info size={18} strokeWidth={2.5} />
            </div>
          </button>
        </div>

        {/* My main floating action button that toggles everything on and off. pointer-events-auto so it stays tappable always. */}
        <button
          onClick={() => setIsFabOpen(!isFabOpen)}
          aria-expanded={isFabOpen}
          aria-label="Toggle Menu"
          className="
      relative h-12 w-12 
      bg-zinc-950 dark:bg-black 
      rounded-2xl flex items-center justify-center 
      shadow-[0_20px_50px_rgba(0,0,0,0.2)] 
      hover:scale-110 active:scale-90 
      transition-all duration-300 focus:outline-none 
      ring-4 ring-black/5 dark:ring-white/10
      overflow-hidden group pointer-events-auto
    "
        >
          {/* I threw in a subtle glow effect for when I hover over the button. */}
          <div className="absolute inset-0 bg-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none" />

          {/* Here's my logo, I give it a cool little spin when the menu is open. */}
          <div
            className={`
      relative h-full w-full transition-transform duration-500 cubic-bezier(0.34, 1.56, 0.64, 1) 
      ${isFabOpen ? "rotate-45" : "rotate-0"}
    `}
          >
            <Image
              src="/logo.png"
              alt="Logo"
              fill
              priority
              className="object-cover"
            />
          </div>
        </button>
      </div>
    </>
  );
}
