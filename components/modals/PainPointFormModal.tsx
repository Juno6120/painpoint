"use client";

// Bringing in the standard hooks and a bunch of Lucide icons to make this form look good.
import { useState, useEffect, useRef, useMemo } from "react";
import {
  X,
  Pin,
  Pencil,
  Activity,
  Brain,
  Briefcase,
  Home,
  Wallet,
  Droplets,
  CircleEllipsis,
  Sparkles,
} from "lucide-react";

// --- Constants ---
// I'm defining my core categories here so I can easily map over them later.
export const CATEGORIES = [
  { id: "Body", icon: Activity, label: "Body" },
  { id: "Mind", icon: Brain, label: "Mind" },
  { id: "Work", icon: Briefcase, label: "Work" },
  { id: "Home", icon: Home, label: "Home" },
  { id: "Money", icon: Wallet, label: "Money" },
  { id: "Flow", icon: Droplets, label: "Flow" },
  { id: "Other", icon: CircleEllipsis, label: "Other" },
];

const SEVERITY_OPTIONS = ["Low", "Medium", "Critical"] as const;

// This little dictionary helps me change the subtext under the severity buttons based on what category is selected.
// It adds a nice personalized touch.
const CATEGORY_CONTEXTS: Record<
  string,
  Record<(typeof SEVERITY_OPTIONS)[number], string>
> = {
  Body: {
    Low: "Slight ache",
    Medium: "Limited motion",
    Critical: "Incapacitated",
  },
  Mind: { Low: "Faint stress", Medium: "Brain fog", Critical: "Burnout alert" },
  Work: {
    Low: "Small delay",
    Medium: "Project hurdle",
    Critical: "Total blocker",
  },
  Home: {
    Low: "Minor clutter",
    Medium: "Broken utility",
    Critical: "Safety issue",
  },
  Money: {
    Low: "Small extra",
    Medium: "Budget strain",
    Critical: "Financial hit",
  },
  Flow: {
    Low: "Tiny distraction",
    Medium: "Lost momentum",
    Critical: "Total stall",
  },
  Other: {
    Low: "Minor annoyance",
    Medium: "Friction",
    Critical: "Blocks flow",
  },
};

// My color styles for the severity buttons.
export const severityStyles = {
  Critical:
    "ring-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800",
  Medium:
    "ring-orange-500 bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800",
  Low: "ring-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
};

// The props this modal expects. It handles both creating new items and editing existing ones.
interface PainPointFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "create" | "edit";
  initialData?: any;
  onSubmit: (data: any) => void;
}

export function PainPointFormModal({
  isOpen,
  onClose,
  mode,
  initialData,
  onSubmit,
}: PainPointFormModalProps) {
  // My form state. I initialize them based on whether we are editing or creating.
  const [title, setTitle] = useState(
    mode === "edit" ? initialData?.title || "" : "",
  );
  const [severity, setSeverity] = useState<string>(
    mode === "edit" ? initialData?.severity || "" : "",
  );
  const [categories, setCategories] = useState<string[]>(
    mode === "edit" ? initialData?.categories || [] : [],
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  // I need a ref to the textarea so I can auto-resize it as the user types.
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Whenever the modal opens, I make sure the state is fresh or populated with the data we are editing.
  useEffect(() => {
    if (isOpen) {
      setTitle(mode === "edit" ? initialData?.title || "" : "");
      setSeverity(mode === "edit" ? initialData?.severity || "" : "");
      setCategories(mode === "edit" ? initialData?.categories || [] : []);
      setIsSubmitting(false);
    }
  }, [isOpen, mode, initialData]);

  // This hook calculates those dynamic descriptions under the severity buttons based on the selected categories.
  const dynamicDescriptions = useMemo(() => {
    const activeCats = categories.length > 0 ? categories : ["Other"];

    return {
      Low: activeCats
        .map(
          (cat) =>
            CATEGORY_CONTEXTS[cat]?.Low || CATEGORY_CONTEXTS["Other"].Low,
        )
        .join(" • "),
      Medium: activeCats
        .map(
          (cat) =>
            CATEGORY_CONTEXTS[cat]?.Medium || CATEGORY_CONTEXTS["Other"].Medium,
        )
        .join(" • "),
      Critical: activeCats
        .map(
          (cat) =>
            CATEGORY_CONTEXTS[cat]?.Critical ||
            CATEGORY_CONTEXTS["Other"].Critical,
        )
        .join(" • "),
    };
  }, [categories]);

  // My auto-resizing logic for the textarea. It adjusts height based on scrollHeight.
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [title, isOpen]);

  // If the modal isn't open, just render nothing.
  if (!isOpen) return null;

  // A helper function to handle selecting/deselecting categories. It also handles the 'Other' edge case.
  const toggleCategory = (catId: string) => {
    setCategories((prev) => {
      if (catId === "Other") return prev.includes("Other") ? [] : ["Other"];
      const filtered = prev.filter((c) => c !== "Other");
      return filtered.includes(catId)
        ? filtered.filter((c) => c !== catId)
        : [...filtered, catId];
    });
  };

  // The main submit handler. It formats the data and sends it back up to the parent component.
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !severity) return;
    setIsSubmitting(true);
    const finalCategories = categories.length > 0 ? categories : ["Other"];
    await onSubmit({
      id: initialData?.id,
      title: title.trim(),
      severity,
      categories: finalCategories,
    });
    setIsSubmitting(false);
  };

  return (
    // The main blurry backdrop for the modal.
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-sm transition-all animate-in fade-in duration-200">
      <div
        className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 border border-zinc-200 dark:border-zinc-800"
        role="dialog"
      >
        {/* The top header bar showing if we are creating or editing. */}
        <div className="flex items-center justify-between px-8 py-6">
          <div className="flex items-center gap-4">
            <div
              className={`flex items-center justify-center w-12 h-12 rounded-2xl ${mode === "create" ? "bg-orange-600 text-white shadow-lg shadow-orange-600/20" : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"}`}
            >
              {mode === "create" ? (
                <Pin size={22} className="rotate-[15deg] fill-current" />
              ) : (
                <Pencil size={20} />
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white leading-tight">
                {mode === "create" ? "New Pain Point" : "Edit Entry"}
              </h2>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] mt-0.5">
                {categories.length > 0
                  ? `Context: ${categories.join(", ")}`
                  : "Log your pain point."}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 rounded-full 
                     bg-zinc-100 dark:bg-zinc-800/50 text-zinc-500 hover:text-zinc-900 dark:hover:text-white 
                     hover:scale-110 active:scale-95
                     transition-all duration-200 group"
          >
            <X
              size={20}
              className="transition-transform group-hover:rotate-90"
            />
          </button>
        </div>

        {/* The main form area. */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-col flex-1 overflow-hidden"
        >
          {/* I added a custom styled scrollbar here so it looks a bit cleaner. */}
          <div
            className="
            px-8 pb-8 space-y-8 overflow-y-auto max-h-[60vh]
            [&::-webkit-scrollbar]:w-1.5
            [&::-webkit-scrollbar-track]:bg-transparent
            [&::-webkit-scrollbar-thumb]:bg-zinc-200
            dark:[&::-webkit-scrollbar-thumb]:bg-zinc-800
            [&::-webkit-scrollbar-thumb]:rounded-full
            hover:[&::-webkit-scrollbar-thumb]:bg-zinc-300
            dark:hover:[&::-webkit-scrollbar-thumb]:bg-zinc-700
            transition-colors
          "
          >
            {/* The main input for the pain point title. It auto-resizes thanks to the ref and effect above. */}
            <div className="relative group">
              <textarea
                ref={textareaRef}
                rows={1}
                placeholder="What's bothering you?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-transparent text-2xl font-semibold text-zinc-900 dark:text-white placeholder:text-zinc-200 dark:placeholder:text-zinc-800 outline-none resize-none overflow-hidden"
              />
              <div className="h-0.5 w-12 bg-zinc-100 dark:bg-zinc-800 group-focus-within:w-full group-focus-within:bg-orange-600 transition-all duration-500 mt-2" />
            </div>

            {/* The severity selection grid. */}
            <div className="space-y-4">
              <label className="text-[11px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
                Impact Level
              </label>
              <div className="grid grid-cols-3 gap-3">
                {SEVERITY_OPTIONS.map((level) => {
                  const isActive = severity === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setSeverity(level)}
                      className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all duration-200 min-h-[84px] ${
                        isActive
                          ? `${severityStyles[level]} ring-2 scale-[1.02]`
                          : "border-zinc-50 dark:border-zinc-800/50 text-zinc-400 hover:border-zinc-200 dark:hover:border-zinc-700"
                      }`}
                    >
                      <span className="text-sm font-bold">{level}</span>
                      <span className="text-[10px] mt-1 text-center opacity-70 font-medium leading-none">
                        {dynamicDescriptions[level]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* The category selection pills. */}
            <div className="space-y-4">
              <label className="text-[11px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
                Categories <span className="italic">(Optional)</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => {
                  const isActive = categories.includes(cat.id);
                  const Icon = cat.icon;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCategory(cat.id)}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                        isActive
                          ? "bg-zinc-950 border-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-md"
                          : "bg-transparent border-zinc-100 text-zinc-500 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-600"
                      }`}
                    >
                      <Icon size={14} strokeWidth={2.5} />
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* The bottom footer area with the submit button. */}
          <div className="px-8 py-6 bg-zinc-50/50 dark:bg-zinc-950/20 border-t border-zinc-100 dark:border-zinc-800/50 flex items-center gap-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-bold text-zinc-400 hover:text-zinc-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim() || !severity || isSubmitting}
              className="
                group relative flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl 
                text-sm font-black tracking-wide text-white bg-orange-600 
                disabled:bg-zinc-200 dark:disabled:bg-zinc-800 disabled:text-zinc-400 
                transition-all duration-300 active:scale-[0.95]
                shadow-[0_10px_20px_-5px_rgba(234,88,12,0.3)]
                hover:shadow-[0_20px_40px_-10px_rgba(234,88,12,0.4)]
                hover:-translate-y-0.5 disabled:shadow-none overflow-hidden
              "
            >
              {/* This adds a cool little shimmer effect over the button when hovered. */}
              <div className="absolute inset-0 w-[200%] h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out pointer-events-none" />

              {isSubmitting ? (
                <div className="flex items-center gap-2">
                  <Pencil className="animate-pulse" size={16} />
                  <span>Saving...</span>
                </div>
              ) : (
                <>
                  {mode === "create" ? (
                    <Pin
                      size={16}
                      className="rotate-[15deg] fill-current group-hover:rotate-[45deg] transition-transform duration-300"
                    />
                  ) : (
                    <Pencil
                      size={16}
                      className="group-hover:scale-125 transition-transform duration-300"
                    />
                  )}
                  <span>
                    {mode === "create" ? "PIN IT NOW" : "SAVE UPDATES"}
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
