"use client";

import { memo, useEffect, useState } from "react";
import { Pin } from "lucide-react";

const PHRASES = [
  "Locating friction...",
  "Scanning for pain...",
  "Mapping obstacles...",
  "Tracking blockers...",
  "Pinning it down...",
];

export const LoadingOverlay = memo(() => {
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setPhraseIndex((i) => (i + 1) % PHRASES.length);
    }, 1500);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      <style>{`
        @keyframes sonar-ring {
          0%   { transform: scale(0.5); opacity: 0.7; }
          100% { transform: scale(2.6); opacity: 0;   }
        }
        @keyframes pin-bounce {
          0%, 100% { transform: translateY(0)    rotate(-45deg); }
          35%       { transform: translateY(-9px) rotate(-45deg); }
          65%       { transform: translateY(3px)  rotate(-45deg); }
        }
        @keyframes phrase-rise {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0);   }
        }
        @keyframes backdrop-in {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
      `}</style>

      <div
        className="fixed inset-0 z-100 flex flex-col items-center justify-center bg-zinc-50/75 dark:bg-zinc-950/75 backdrop-blur-[3px]"
        style={{ animation: "backdrop-in 0.25s ease-out forwards" }}
      >
        {/* Subtle dot-grid overlay for texture */}
        <div
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle, #f97316 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        {/* Sonar burst + pin */}
        <div className="relative flex items-center justify-center w-24 h-24">
          {/* Three staggered sonar rings */}
          {[0, 0.5, 1.0].map((delay, i) => (
            <span
              key={i}
              className="absolute inset-0 rounded-full border border-orange-500/60"
              style={{
                animation: `sonar-ring 2.1s ease-out ${delay}s infinite`,
              }}
            />
          ))}

          {/* Glow halo */}
          <span className="absolute w-14 h-14 rounded-full bg-orange-500/20 blur-md" />

          {/* Pin icon */}
          <div
            className="relative z-10 w-13 h-13 rounded-full bg-orange-500 flex items-center justify-center shadow-xl shadow-orange-500/40"
            style={{ animation: "pin-bounce 1.3s ease-in-out infinite" }}
          >
            <Pin
              size={22}
              className="text-white fill-white"
              strokeWidth={1.5}
            />
          </div>
        </div>

        {/* Divider line */}
        <div className="mt-7 mb-4 w-8 h-px bg-orange-500/40 rounded-full" />

        {/* Rotating phrase */}
        <div className="h-5 overflow-hidden flex items-center">
          <p
            key={phraseIndex}
            className="text-[10px] font-black uppercase tracking-[0.35em] text-zinc-400 dark:text-zinc-500"
            style={{ animation: "phrase-rise 0.45s ease-out forwards" }}
          >
            {PHRASES[phraseIndex]}
          </p>
        </div>
      </div>
    </>
  );
});

LoadingOverlay.displayName = "LoadingOverlay";
