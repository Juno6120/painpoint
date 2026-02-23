"use client";

import { useState } from "react";
import { RefreshCcw, Trash2, Calendar, Zap } from "lucide-react";
import { PainPoint } from "@/types";
import { CATEGORIES, severityStyles } from "@/constants";

interface EliminatedPointProps {
  pain: PainPoint;
  formatDate: (d: string) => string;
  onRestore: (id: string) => void;
  onPermanentDelete: (id: string) => void;
}

export function EliminatedPoint({
  pain,
  formatDate,
  onRestore,
  onPermanentDelete,
}: EliminatedPointProps) {
  const [isTitleExpanded, setIsTitleExpanded] = useState(false);
  const [isNoteExpanded, setIsNoteExpanded] = useState(false);

  const MAX_LENGTH = 150;

  const isTitleLong = pain.title && pain.title.length > MAX_LENGTH;
  const displayTitle =
    isTitleExpanded || !isTitleLong
      ? pain.title
      : `${pain.title.substring(0, MAX_LENGTH)}...`;

  const isNoteLong =
    pain.elimination_note && pain.elimination_note.length > MAX_LENGTH;
  const displayNote =
    isNoteExpanded || !isNoteLong
      ? pain.elimination_note
      : `${pain.elimination_note?.substring(0, MAX_LENGTH)}...`;

  return (
    <div className="w-full overflow-hidden break-words bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 opacity-75 hover:opacity-100 transition-opacity">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-3">
        <div className="flex items-center gap-3 flex-wrap">
          <span
            className={`px-2.5 py-1 rounded-md text-xs font-bold tracking-wide ${severityStyles[pain.severity as keyof typeof severityStyles]}`}
          >
            {pain.severity}
          </span>
          <span className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
            <Calendar size={13} className="opacity-70" />
            {formatDate(pain.created_at)}
          </span>
        </div>

        <div className="flex items-center gap-1 self-end sm:self-auto flex-shrink-0">
          <button
            onClick={() => onRestore(pain.id)}
            className="p-2 text-zinc-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
            title="Restore PainPoint"
          >
            <RefreshCcw size={16} />
          </button>
          <button
            onClick={() => onPermanentDelete(pain.id)}
            className="p-2 text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            title="Permanently Delete"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="mb-4 text-base w-full">
        <span className="text-zinc-600 dark:text-zinc-400 line-through decoration-zinc-300 dark:decoration-zinc-600">
          {displayTitle}
        </span>
        {isTitleLong && (
          <button
            onClick={() => setIsTitleExpanded(!isTitleExpanded)}
            className="ml-2 text-sm font-medium text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 hover:underline focus:outline-none"
          >
            {isTitleExpanded ? "show less" : "read full description"}
          </button>
        )}
      </div>

      {pain.elimination_note && (
        <div className="bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30 rounded-xl p-4 flex gap-3 overflow-hidden">
          <Zap size={18} className="text-emerald-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide mb-1">
              How you eliminated it
            </h4>
            <p className="text-sm text-zinc-700 dark:text-zinc-300">
              {displayNote}
              {isNoteLong && (
                <button
                  onClick={() => setIsNoteExpanded(!isNoteExpanded)}
                  className="ml-2 text-emerald-600 dark:text-emerald-400 hover:underline font-medium focus:outline-none"
                >
                  {isNoteExpanded ? "show less" : "read full description"}
                </button>
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
