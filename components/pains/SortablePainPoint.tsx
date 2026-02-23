"use client";

import { useState } from "react";
import {
  Pin,
  CheckSquare,
  Square,
  Pencil,
  Zap,
  Calendar,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { PainPoint } from "@/types";
import { CATEGORIES, pinColors, severityStyles } from "@/constants";

interface Props {
  pain: PainPoint;
  newlyPinnedId: string | null;
  handleOpenEdit: (p: PainPoint) => void;
  handleDeleteTrigger: (id: string) => void;
  formatDate: (d: string) => string;
  isSelectionMode: boolean;
  isSelected: boolean;
  onToggleSelection: (id: string) => void;
}

export function SortablePainPoint({
  pain,
  newlyPinnedId,
  handleOpenEdit,
  handleDeleteTrigger,
  formatDate,
  isSelectionMode,
  isSelected,
  onToggleSelection,
}: Props) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <li
      onClick={() => isSelectionMode && onToggleSelection(pain.id)}
      className={`group relative bg-white dark:bg-zinc-900 rounded-2xl p-5 sm:p-6 transition-all duration-200 ${
        isSelectionMode ? "cursor-pointer" : "cursor-default"
      } ${
        isSelected
          ? "ring-2 ring-orange-500 bg-orange-50/50 dark:bg-orange-900/10 shadow-md"
          : "border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md hover:border-orange-500/50"
      } ${
        newlyPinnedId === pain.id
          ? "animate-in zoom-in-95 spin-in-1 duration-500"
          : ""
      }`}
    >
      <div
        className={`absolute -top-2.5 -left-2.5 z-20 transition-transform duration-500 ${
          newlyPinnedId === pain.id ? "scale-150 rotate-12" : "scale-100"
        }`}
      >
        <Pin
          size={24}
          className={`${pinColors[pain.severity as keyof typeof pinColors]} -rotate-45 drop-shadow-sm`}
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-3">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {isSelectionMode && (
            <div
              className={`transition-colors flex-shrink-0 ${
                isSelected
                  ? "text-orange-500"
                  : "text-zinc-300 dark:text-zinc-600"
              }`}
            >
              {isSelected ? <CheckSquare size={22} /> : <Square size={22} />}
            </div>
          )}

          <div className="flex items-center gap-3 flex-wrap">
            <span
              className={`px-2.5 py-1 rounded-md text-xs font-bold tracking-wide ${
                severityStyles[pain.severity as keyof typeof severityStyles]
              }`}
            >
              {pain.severity}
            </span>
            {(pain.categories || []).map((catId) => {
              const catDef = CATEGORIES.find((c) => c.id === catId);
              if (!catDef) return null;

              // Correctly handle the component reference from constants
              const CategoryIcon = catDef.icon;

              return (
                <span
                  key={catId}
                  className="px-2 py-1 rounded-md text-xs font-semibold tracking-wide bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5 border border-zinc-200 dark:border-zinc-700"
                >
                  <CategoryIcon size={14} className="opacity-70" />
                  {catDef.label}
                </span>
              );
            })}
            <span className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
              <Calendar size={13} className="opacity-70" />
              {formatDate(pain.created_at)}
            </span>
          </div>
        </div>

        {!isSelectionMode && (
          <div className="flex items-center gap-2 transition-opacity self-end sm:self-auto flex-shrink-0">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleOpenEdit(pain);
              }}
              className="group/edit flex items-center gap-1.5 p-2 text-zinc-400 hover:text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded-lg transition-all"
            >
              <span className="max-w-0 overflow-hidden group-hover/edit:max-w-xs transition-all duration-300 ease-in-out text-[10px] font-bold uppercase tracking-wider">
                edit
              </span>
              <Pencil size={16} />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteTrigger(pain.id);
              }}
              className="group/elim flex items-center gap-1.5 p-2 text-zinc-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-all"
            >
              <span className="max-w-0 overflow-hidden group-hover/elim:max-w-xs transition-all duration-300 ease-in-out text-[10px] font-bold uppercase tracking-wider">
                eliminate
              </span>
              <Zap size={16} />
            </button>
          </div>
        )}
      </div>

      <div className="pl-9 sm:pl-10 w-full">
        <p
          className={`text-zinc-800 dark:text-zinc-200 text-base sm:text-lg leading-relaxed whitespace-pre-wrap break-words transition-all ${
            !isExpanded ? "line-clamp-3" : ""
          }`}
        >
          {pain.title}
        </p>
        {pain.title.length > 150 && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
            className="mt-3 text-sm font-semibold text-orange-500 hover:text-orange-600 flex items-center gap-1.5 group/btn"
          >
            {isExpanded ? (
              <>
                <ChevronUp size={16} /> Show less
              </>
            ) : (
              <>
                <ChevronDown size={16} /> Read full description
              </>
            )}
          </button>
        )}
      </div>
    </li>
  );
}
