"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { severityStyles } from "@/constants";
import { PainPoint } from "@/types";
import { Calendar, ChevronDown, ChevronUp, ArrowUpRight } from "lucide-react";

export default function PainPointCard({ pain }: { pain: PainPoint }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const router = useRouter();

  const toggleExpand = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevents any ancestor <a> / <Link> from navigating
    e.stopPropagation(); // Prevents the card's own onClick from firing
    setIsExpanded((prev) => !prev);
  };

  return (
    <div
      onClick={() => router.push(`/pin/all?edit=${pain.id}`)}
      className="group cursor-pointer bg-white dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 hover:shadow-lg transition-all duration-200 border-l-4 border-l-transparent hover:border-l-orange-500 hover:-translate-y-0.5 flex flex-col gap-2.5 relative"
    >
      {/* --- TOP METADATA ROW --- */}
      <div className="flex justify-between items-center">
        <span
          className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
            severityStyles[pain.severity as keyof typeof severityStyles]
          }`}
        >
          {pain.severity}
        </span>

        <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
          <Calendar size={12} className="opacity-70" />
          <span>
            {new Date(pain.created_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        </div>
      </div>

      {/* --- TITLE & INTERACTION ICON --- */}
      <div className="relative pr-6">
        <h3
          className={`text-[15px] sm:text-base font-semibold leading-snug text-zinc-800 dark:text-zinc-100 group-hover:text-orange-500 transition-colors wrap-break-word whitespace-pre-wrap ${
            isExpanded ? "" : "line-clamp-2"
          }`}
        >
          {pain.title}
        </h3>

        {/* Subtle arrow that appears on hover to indicate routing */}
        <div className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-200 text-orange-500">
          <ArrowUpRight size={18} />
        </div>
      </div>

      {/* --- EXPAND / COLLAPSE TOGGLE --- */}
      {pain.title.length > 60 && (
        <button
          type="button"
          onClick={toggleExpand}
          className="mt-1 flex items-center gap-1 text-xs font-semibold text-zinc-500 hover:text-orange-500 self-start transition-colors z-10 p-1 -ml-1 rounded"
          aria-expanded={isExpanded}
        >
          {isExpanded ? (
            <>
              Show less <ChevronUp size={14} />
            </>
          ) : (
            <>
              Read more <ChevronDown size={14} />
            </>
          )}
        </button>
      )}
    </div>
  );
}
