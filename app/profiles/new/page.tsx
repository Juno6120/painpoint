"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { signUpWithProfile } from "@/lib/services/profileService";
import {
  AlertCircle,
  CheckCircle2,
  X,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";

import FabMenu from "@/components/layout/FabMenu";
import { AboutModal } from "@/components/modals/AboutModal";
import { BugModal } from "@/components/modals/BugModal";

// 1. We renamed your main export to a standard function component
function ProfileFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const mode = searchParams.get("mode");

  // I'm keeping track of all my form inputs and UI states like loading and notifications here.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);

  const [notification, setNotification] = useState<{
    message: string;
    type: "error" | "success";
  } | null>(null);

  const [isSignUp, setIsSignUp] = useState(mode !== "login");

  const [showBugModal, setShowBugModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [user, setUser] = useState<any>(null);

  // I'm using these effects to sync the auth mode with the URL and fetch the user on mount.
  useEffect(() => {
    setIsSignUp(mode !== "login");
  }, [mode]);

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();
  }, []);

  // I'll trigger the Google OAuth flow here and handle any immediate errors that pop up.
  const handleGoogleLogin = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
      },
    });

    if (error) {
      setNotification({ message: error.message, type: "error" });
      setLoading(false);
    }
  };

  // Just a quick regex check I wrote to make sure the email format actually makes sense.
  const isValidEmail = (emailStr: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(emailStr);
  };

  // I'm hitting the database here to see if a username is already claimed before letting someone sign up.
  const checkUsernameExists = async (usernameToCheck: string) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("username")
      .ilike("username", usernameToCheck)
      .maybeSingle();

    if (error && error.code !== "PGRST116") {
      console.error("Error checking username:", error);
    }
    return !!data;
  };

  // This is my main function for handling both sign-ups and logins when the form is submitted.
  const handleAuth = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setNotification(null);

    if (!isValidEmail(email)) {
      setNotification({
        message: "Please enter a valid email address.",
        type: "error",
      });
      setLoading(false);
      return;
    }

    if (isSignUp) {
      if (password.length < 8) {
        setNotification({
          message: "Password must be at least 8 characters long.",
          type: "error",
        });
        setLoading(false);
        return;
      }

      const usernameExists = await checkUsernameExists(username);
      if (usernameExists) {
        setNotification({
          message: "This username is already taken. Please choose another one.",
          type: "error",
        });
        setLoading(false);
        return;
      }
    }

    try {
      if (isSignUp) {
        await signUpWithProfile(email, password, {
          username,
          display_name: displayName,
        });
        setNotification({
          message:
            "Account and Profile created! Please check your email for verification.",
          type: "success",
        });
        setEmail("");
        setPassword("");
        setUsername("");
        setDisplayName("");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          if (error.message.includes("Invalid login credentials")) {
            throw new Error(
              "Invalid email or password. If you originally signed up with Google, please click 'Continue with Google' above.",
            );
          }
          throw error;
        }

        router.refresh();
        router.push("/");
      }
    } catch (error: any) {
      console.error("Auth Error:", error.message);
      setNotification({
        message: error.message,
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  // I'm rendering the UI here, starting with the toast notifications and modal overlays.
  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 flex flex-col justify-center p-4 sm:p-8 relative selection:bg-orange-500/30 transition-colors duration-300">
      {notification && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] w-full max-w-sm animate-in fade-in slide-in-from-top-4 duration-300 px-4">
          <div
            className={`p-4 rounded-2xl border backdrop-blur-md flex items-start gap-3 shadow-2xl ${
              notification.type === "error"
                ? "bg-red-50 dark:bg-red-950/90 border-red-200 dark:border-red-900/50 text-red-800 dark:text-red-200"
                : "bg-orange-50 dark:bg-orange-950/90 border-orange-200 dark:border-orange-900/50 text-orange-800 dark:text-orange-200"
            }`}
          >
            {notification.type === "error" ? (
              <AlertCircle className="shrink-0 text-red-500 mt-0.5" size={18} />
            ) : (
              <CheckCircle2
                className="shrink-0 text-orange-500 mt-0.5"
                size={18}
              />
            )}
            <div className="flex-1 text-sm font-medium leading-relaxed">
              {notification.message}
            </div>
            <button
              onClick={() => setNotification(null)}
              className="shrink-0 p-1 opacity-60 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10 rounded-md transition-all"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {showBugModal && (
        <BugModal
          userEmail={user?.email || "Guest"}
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

      {/* I'm putting the logo and the back button in the header section. */}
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

      {/* This is the main card containing the social login, the email form, and the mode toggle. */}
      <div className="w-full max-w-md mx-auto bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 rounded-3xl shadow-xl">
        <h2 className="text-2xl font-black mb-6 flex items-center gap-2">
          {isSignUp ? "Create" : "Welcome"}{" "}
          <span className="text-orange-500">
            {isSignUp ? "Profile" : "Back"}
          </span>
        </h2>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 font-bold py-3.5 rounded-xl transition-all mb-6 disabled:opacity-70 active:scale-[0.98]"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Continue with Google
        </button>

        <div className="relative mb-6 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-zinc-200 dark:border-zinc-800"></div>
          </div>
          <div className="relative bg-white dark:bg-zinc-900 px-3 text-[10px] font-bold tracking-widest uppercase text-zinc-400">
            Or continue with email
          </div>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-zinc-500 uppercase tracking-wide ml-1">
              Email Address
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3.5 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all"
            />
          </div>

          <div className="space-y-1 relative">
            <label className="text-[11px] font-bold text-zinc-500 uppercase tracking-wide ml-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3.5 pr-12 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 bg-zinc-200 dark:bg-zinc-800 rounded-md transition-colors"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {isSignUp && (
            <div className="space-y-4 pt-2 animate-in fade-in slide-in-from-top-2">
              <div className="h-px bg-zinc-100 dark:bg-zinc-800 w-full mb-2"></div>

              <div className="space-y-1">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-[11px] font-bold text-zinc-500 uppercase tracking-wide">
                    Username
                  </label>
                  <span className="text-[10px] text-zinc-400 font-medium">
                    {username.length}/20
                  </span>
                </div>
                <input
                  type="text"
                  placeholder="e.g. lonyasis"
                  value={username}
                  onChange={(e) =>
                    setUsername(e.target.value.replace(/\s+/g, ""))
                  }
                  maxLength={20}
                  required
                  className="w-full bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3.5 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-[11px] font-bold text-zinc-500 uppercase tracking-wide">
                    Display Name
                  </label>
                  <span className="text-[10px] text-zinc-400 font-medium">
                    {displayName.length}/20
                  </span>
                </div>
                <input
                  type="text"
                  placeholder="e.g. Lon Yasis"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  maxLength={20}
                  required
                  className="w-full bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3.5 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:hover:bg-orange-500 text-white font-bold py-3.5 mt-6 rounded-xl transition-all shadow-lg shadow-orange-500/20 active:scale-[0.98]"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Processing...
              </>
            ) : isSignUp ? (
              "Create Profile"
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        <div className="mt-8 text-center pt-2">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {isSignUp ? "Already have an account?" : "Don't have an account?"}
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setNotification(null);
              }}
              className="ml-2 font-bold text-zinc-900 dark:text-white hover:text-orange-500 dark:hover:text-orange-400 transition-colors"
            >
              {isSignUp ? "Sign In" : "Create one"}
            </button>
          </p>
        </div>
      </div>
    </main>
  );
}

// 2. We export a new default component that wraps everything in Suspense
export default function NewProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-50 dark:bg-black flex items-center justify-center">
          <Loader2 className="animate-spin text-orange-500" size={32} />
        </div>
      }
    >
      <ProfileFormContent />
    </Suspense>
  );
}
