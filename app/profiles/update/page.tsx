"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { CheckCircle2, AlertCircle, Loader2, X } from "lucide-react";
import FabMenu from "@/components/layout/FabMenu";
import { AboutModal } from "@/components/modals/AboutModal";
import { BugModal } from "@/components/modals/BugModal";

// I built this fancy overlay to keep users occupied while things are syncing.
const LoadingOverlay = () => (
  <div className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-white/80 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-300 rounded-3xl">
    <div className="relative flex items-center justify-center">
      <div className="absolute h-16 w-16 animate-ping rounded-full bg-orange-500/20 opacity-75"></div>
      <div className="absolute h-12 w-12 animate-pulse rounded-full bg-orange-500/40"></div>
      <div className="relative rounded-full bg-orange-500 p-3 shadow-xl shadow-orange-500/40 text-white">
        <Loader2 className="animate-spin" size={24} />
      </div>
    </div>
    <p className="mt-6 text-xs font-black uppercase tracking-[0.2em] text-orange-500 animate-pulse">
      Syncing...
    </p>
  </div>
);

export default function UpdateProfilePage() {
  // I'm setting up all my state here to track user info and UI toggles.
  const [username, setUsername] = useState("");
  const [originalUsername, setOriginalUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const [showBugModal, setShowBugModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);

  // I'm using this to show success or error alerts at the top.
  const [alert, setAlert] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const router = useRouter();

  // I'm grabbing the user's current session and profile data from Supabase.
  const loadProfile = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      router.push("/profiles/new");
      return;
    }

    setEmail(session.user.email || "");

    const { data, error } = await supabase
      .from("profiles")
      .select("username, display_name")
      .eq("id", session.user.id)
      .single();

    if (data && !error) {
      setUsername(data.username || "");
      setOriginalUsername(data.username || "");
      setDisplayName(data.display_name || "");
    }
    setFetching(false);
  }, [router]);

  // I'll fire off the profile loader as soon as the component wakes up.
  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  // I'm double-checking the database to make sure a username isn't already taken.
  const checkUsernameExists = async (usernameToCheck: string) => {
    if (usernameToCheck.toLowerCase() === originalUsername.toLowerCase()) {
      return false;
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("id")
      .ilike("username", usernameToCheck)
      .maybeSingle();

    if (error && error.code !== "PGRST116") {
      console.error("Error checking username:", error);
    }
    return !!data;
  };

  // I'm handling the form submission, validating the input, and updating the DB.
  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setAlert(null);

    try {
      if (!username || username.trim().length === 0) {
        throw new Error("Username cannot be empty.");
      }

      const usernameTaken = await checkUsernameExists(username);
      if (usernameTaken) {
        throw new Error(
          "This username is already taken. Please choose another one.",
        );
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) throw new Error("Session expired. Please log in again.");

      const { error } = await supabase.from("profiles").upsert({
        id: session.user.id,
        username: username.replace(/\s+/g, ""),
        display_name: displayName,
      });

      if (error) throw error;

      setAlert({ message: "Profile updated successfully!", type: "success" });
      setOriginalUsername(username);

      setTimeout(() => {
        router.refresh();
        router.push("/");
      }, 1500);
    } catch (error: any) {
      setAlert({ message: error.message, type: "error" });
      setTimeout(() => setAlert(null), 5000);
    } finally {
      setLoading(false);
    }
  };

  // I'm rendering the UI here with all the alerts, modals, and the main form.
  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 flex flex-col justify-center p-4 sm:p-8 relative overflow-hidden selection:bg-orange-500/30 transition-colors duration-300">
      {alert && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] w-full max-w-sm px-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <div
            className={`flex items-start gap-3 px-5 py-4 rounded-2xl border shadow-2xl backdrop-blur-xl ${
              alert.type === "success"
                ? "bg-orange-50 dark:bg-orange-950/90 border-orange-200 dark:border-orange-500/50 text-orange-800 dark:text-orange-400"
                : "bg-red-50 dark:bg-red-950/90 border-red-200 dark:border-red-500/50 text-red-800 dark:text-red-400"
            }`}
          >
            {alert.type === "success" ? (
              <CheckCircle2 size={20} className="shrink-0 mt-0.5" />
            ) : (
              <AlertCircle size={20} className="shrink-0 mt-0.5" />
            )}
            <p className="text-sm font-medium leading-relaxed">
              {alert.message}
            </p>
          </div>
        </div>
      )}

      {showBugModal && (
        <BugModal
          userEmail={email || "Guest"}
          onClose={() => setShowBugModal(false)}
          setIsLoading={setLoading}
        />
      )}

      {showAboutModal && (
        <AboutModal onClose={() => setShowAboutModal(false)} />
      )}

      <FabMenu
        onReportBug={() => setShowBugModal(true)}
        onAbout={() => setShowAboutModal(true)}
      />

      <div className="max-w-md w-full mx-auto mb-6 flex items-center justify-between px-2">
        <Link
          href="/"
          className="flex items-center gap-2 hover:opacity-80 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded-lg"
        >
          <Image
            src="/painpointnbg.svg"
            alt="Logo"
            width={100}
            height={20}
            priority
          />
        </Link>

        <button
          type="button"
          onClick={() => router.back()}
          className="group flex items-center gap-2 px-4 py-2 rounded-full 
             bg-zinc-100 dark:bg-zinc-800/50 text-zinc-600 dark:text-zinc-400 
             hover:text-zinc-900 dark:hover:text-white 
             border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700
             hover:scale-105 active:scale-95
             transition-all duration-200 shadow-sm"
        >
          <X
            size={18}
            className="transition-transform duration-300 group-hover:rotate-90"
          />
          <span className="text-sm font-semibold tracking-wide">Cancel</span>
        </button>
      </div>

      <div className="relative w-full max-w-md mx-auto bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 rounded-3xl shadow-xl">
        {(fetching || loading) && <LoadingOverlay />}

        <div className="mb-8">
          <h2 className="text-2xl font-black flex items-center gap-2">
            Edit <span className="text-orange-500">Profile</span>
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Update your personal details below.
          </p>
        </div>

        <form onSubmit={handleUpdate} className="space-y-5">
          <div className="space-y-1">
            <label className="text-[11px] uppercase font-bold text-zinc-500 tracking-wide ml-1">
              Registered Email
            </label>
            <input
              type="email"
              value={email}
              disabled
              className="w-full bg-zinc-100 dark:bg-zinc-950/30 border border-zinc-200 dark:border-zinc-800/50 rounded-xl p-3.5 text-zinc-400 dark:text-zinc-600 cursor-not-allowed select-none"
            />
            <p className="text-[10px] text-zinc-500 ml-1 mt-1 font-medium">
              Email cannot be changed directly.
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center ml-1">
              <label className="text-[11px] uppercase font-bold text-zinc-500 tracking-wide">
                Username
              </label>
              <span className="text-[10px] text-zinc-400 font-medium">
                {username.length}/20
              </span>
            </div>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value.replace(/\s+/g, ""))}
              maxLength={20}
              required
              className="w-full bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3.5 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all"
              placeholder="Your unique handle"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center ml-1">
              <label className="text-[11px] uppercase font-bold text-zinc-500 tracking-wide">
                Display Name
              </label>
              <span className="text-[10px] text-zinc-400 font-medium">
                {displayName.length}/20
              </span>
            </div>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={20}
              required
              className="w-full bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3.5 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all"
              placeholder="How others see you"
            />
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={loading || fetching || !username || !displayName}
              className="w-full flex justify-center items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 rounded-xl transition-all disabled:opacity-50 disabled:hover:bg-orange-500 shadow-lg shadow-orange-500/20 active:scale-[0.98]"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
