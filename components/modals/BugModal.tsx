"use client";

// I'm bringing in my React hooks, some icons for the UI, and my Supabase client to handle the database insert.
import { useState, memo, useEffect } from "react";
import { Bug, Send, X, CheckCircle2, AlertCircle } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";

// I need these props to know who is reporting the bug and to control the modal's open/loading states.
interface BugModalProps {
  userEmail: string;
  onClose: () => void;
  setIsLoading: (v: boolean) => void;
}

export const BugModal = memo(
  ({ userEmail, onClose, setIsLoading }: BugModalProps) => {
    // I'm setting up state here to track the user's input, the submission status, and any errors that pop up.
    const [bugDescription, setBugDescription] = useState("");
    const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
    const [errorMessage, setErrorMessage] = useState("");

    // I want to make sure users can easily back out, so I'm listening for the Escape key here.
    useEffect(() => {
      const handleEsc = (e: KeyboardEvent) => {
        if (e.key === "Escape") onClose();
      };
      window.addEventListener("keydown", handleEsc);
      return () => window.removeEventListener("keydown", handleEsc);
    }, [onClose]);

    // This is my main submit function where I fire the description off to Supabase and handle the UI feedback.
    const handleSendBug = async () => {
      setIsLoading(true);
      setStatus("idle");

      const { error } = await supabase
        .from("bug_reports")
        .insert([
          { user_email: userEmail || "Guest", description: bugDescription },
        ]);

      setIsLoading(false);

      if (error) {
        setStatus("error");
        setErrorMessage("System hiccup. Please try again shortly.");
        console.error(error);
      } else {
        setStatus("success");
        setBugDescription("");
        setTimeout(() => {
          onClose();
          setStatus("idle");
        }, 1500);
      }
    };

    return (
      <>
        {/* This is my dark, blurry backdrop. If you click it, the modal closes. */}
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-zinc-950/40 backdrop-blur-md animate-in fade-in duration-300 p-4"
          onClick={onClose}
        >
          {/* Here is the actual modal box. I stop the click propagation so clicking inside doesn't close it. */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-8 rounded-[32px] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.25)] max-w-md w-full overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-8 duration-300"
          >
            {/* I threw in a subtle orange glowing orb in the background for a bit of flavor. */}
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-orange-500/5 rounded-full blur-2xl pointer-events-none" />

            {/* My trusty close button up in the top right corner. */}
            <button
              onClick={onClose}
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

            {status === "success" ? (
              /* When the bug successfully sends, I swap out the form for this nice confirmation screen. */
              <div className="py-10 text-center animate-in zoom-in-90 duration-300">
                <div className="w-20 h-20 bg-green-50 dark:bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 size={44} strokeWidth={1.5} />
                </div>
                <h3 className="text-2xl font-black text-zinc-900 dark:text-zinc-100 mb-2">
                  Caught it!
                </h3>
                <p className="text-zinc-500 dark:text-zinc-400 text-sm">
                  Your report is in the queue. Thanks for helping out.
                </p>
              </div>
            ) : (
              /* If we aren't in a success state, I show the actual reporting form. */
              <>
                {/* This is my header section with the bug icon and title. */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2.5 bg-orange-500/10 rounded-2xl text-orange-500">
                    <Bug size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight">
                      Report Bug
                    </h3>
                    <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
                      Help refine the experience
                    </p>
                  </div>
                </div>

                {/* If Supabase throws an error, I display this little warning banner. */}
                {status === "error" && (
                  <div className="flex items-center gap-2 p-3 mb-4 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-bold rounded-xl animate-in fade-in slide-in-from-top-1">
                    <AlertCircle size={14} />
                    {errorMessage}
                  </div>
                )}

                {/* Here's the textarea where the user actually types out what went wrong. */}
                <div className="relative group">
                  <textarea
                    value={bugDescription}
                    onChange={(e) => setBugDescription(e.target.value)}
                    placeholder="Describe the issue... (e.g. The filter bar overlaps on mobile)"
                    className="w-full h-40 p-5 rounded-[24px] bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 focus:border-orange-500/50 focus:ring-4 focus:ring-orange-500/5 text-sm leading-relaxed transition-all resize-none outline-none placeholder:text-zinc-400 dark:text-white"
                  />
                  <div className="absolute bottom-4 right-5 text-[10px] font-bold text-zinc-400">
                    {bugDescription.length > 0 &&
                      `${bugDescription.length} characters`}
                  </div>
                </div>

                {/* My submit button and footer section. */}
                <div className="mt-6 flex flex-col gap-4">
                  <button
                    onClick={handleSendBug}
                    disabled={!bugDescription.trim()}
                    className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] bg-orange-500 text-white hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/25 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none"
                  >
                    <Send size={14} strokeWidth={3} />
                    Send Report
                  </button>

                  {/* Just a tiny reminder at the bottom showing the user's current email or guest status. */}
                  <div className="flex justify-center items-center gap-2">
                    <span className="h-[1px] w-8 bg-zinc-100 dark:bg-zinc-800" />
                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">
                      Logged as{" "}
                      <span className="text-orange-500/80">
                        {userEmail || "Guest"}
                      </span>
                    </p>
                    <span className="h-[1px] w-8 bg-zinc-100 dark:bg-zinc-800" />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </>
    );
  },
);

BugModal.displayName = "BugModal";
