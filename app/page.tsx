"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { User as SupabaseUser } from "@supabase/supabase-js";
import { Pin, LayoutDashboard } from "lucide-react";

import { PainPoint } from "@/types";
import { LoadingOverlay } from "@/components/ui/LoadingOverlay";
import { LogoutModal } from "@/components/modals/LogoutModal";
import { AboutModal } from "@/components/modals/AboutModal";
import { BugModal } from "@/components/modals/BugModal";
import Header from "@/components/layout/Header";
import FabMenu from "@/components/layout/FabMenu";
import PainPointCard from "@/components/pains/PainPointCard";

export default function Home() {
  // I'm keeping track of my user's data, loading status, and which modals are currently open.
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [profile, setProfile] = useState<{ display_name: string } | null>(null);
  const [painPoints, setPainPoints] = useState<PainPoint[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showBugModal, setShowBugModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);

  // I need this to navigate around the app.
  const router = useRouter();

  // I'm checking the current session here and listening for any login or logout events.
  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => setUser(data.session?.user ?? null));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  // I'm grabbing the user's profile and their 3 most recent pain points at the same time to speed things up.
  useEffect(() => {
    if (!user?.id) {
      setProfile(null);
      setPainPoints([]);
      return;
    }

    let isMounted = true;

    const fetchDashboardData = async () => {
      setIsLoading(true);
      const [profileRes, painPointsRes] = await Promise.all([
        supabase
          .from("profiles")
          .select("display_name")
          .eq("id", user.id)
          .single(),
        supabase
          .from("pain_points")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(3),
      ]);

      if (isMounted) {
        if (!profileRes.error) setProfile(profileRes.data);
        if (!painPointsRes.error)
          setPainPoints(painPointsRes.data as PainPoint[]);
        setIsLoading(false);
      }
    };

    fetchDashboardData();
    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  // I'm handling the logout process here: clearing out data, closing the modal, and refreshing the page.
  const confirmLogout = useCallback(async () => {
    setShowLogoutModal(false);
    setIsLoading(true);
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setIsLoading(false);
    router.refresh();
  }, [router]);

  return (
    <div className="min-h-screen relative">
      <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 font-sans selection:bg-orange-500 selection:text-white transition-colors duration-300">
        {/* Here's my UI layout setup. I'm dropping in overlays and modals first. */}
        {isLoading && <LoadingOverlay />}

        {showLogoutModal && (
          <LogoutModal
            onConfirm={confirmLogout}
            onCancel={() => setShowLogoutModal(false)}
          />
        )}

        {showBugModal && (
          <BugModal
            userEmail={user?.email || "Guest"}
            onClose={() => setShowBugModal(false)}
            setIsLoading={setIsLoading}
          />
        )}

        {showAboutModal && (
          <AboutModal onClose={() => setShowAboutModal(false)} />
        )}

        <FabMenu
          onReportBug={() => setShowBugModal(true)}
          onAbout={() => setShowAboutModal(true)}
        />

        <Header user={user} onLogoutClick={() => setShowLogoutModal(true)} />

        {/* This is my main dashboard content. I'm showing a personalized greeting and my primary call-to-action button. */}
        <main className="max-w-3xl mx-auto px-6 pt-32 pb-20 relative">
          <section className="w-full mb-10 text-center sm:text-left overflow-hidden">
            <h1 className="text-5xl sm:text-6xl font-black tracking-tight mb-6 text-zinc-900 dark:text-white leading-[1.1] break-words">
              {profile?.display_name
                ? `Hey, ${profile.display_name}.`
                : "What’s slowing"}{" "}
              <br />
              <span className="text-orange-500">
                {profile?.display_name
                  ? "What’s the friction today?"
                  : "you down?"}
              </span>
            </h1>
            <p className="text-lg text-zinc-500 dark:text-zinc-400 max-w-full sm:max-w-lg mx-auto sm:mx-0 leading-relaxed">
              Don't let pain points accumulate. Identify it, pin it, and
              eliminate it before it becomes a roadblock.
            </p>
          </section>

          <div className="sticky top-24 z-40 mb-12 flex justify-center sm:justify-start pointer-events-none">
            <Link
              href={user ? "/pin/all?mode=new" : "/profiles/new?mode=signup"}
              className="pointer-events-auto inline-flex items-center justify-center gap-3 bg-zinc-900 dark:bg-white text-white dark:text-black font-bold text-lg py-4 px-8 rounded-full transition-all hover:scale-105 shadow-xl w-full sm:w-auto hover:bg-orange-500 dark:hover:bg-orange-500 hover:text-white"
            >
              <Pin size={20} />
              {painPoints.length > 0
                ? "Pin New PainPoint"
                : "Start Pinning PainPoints"}
            </Link>
          </div>

          {/* If I have an active user, I'll list out their recent pain points or show a friendly empty state if they have none. */}
          {user && (
            <section className="animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2">
                  <LayoutDashboard size={20} className="text-orange-500" />
                  <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
                    Recent PainPoints
                  </h2>
                </div>
                {painPoints.length > 0 && (
                  <Link
                    href="/pin/all"
                    className="text-sm font-semibold text-orange-500 hover:text-orange-600 transition-colors"
                  >
                    View all pains →
                  </Link>
                )}
              </div>

              <div className="space-y-4">
                {painPoints.length > 0 ? (
                  painPoints.map((pain) => (
                    <Link
                      key={pain.id}
                      href={`/pin/all?focus=${pain.id}`}
                      className="block transition-transform hover:scale-[1.01]"
                    >
                      <PainPointCard pain={pain} />
                    </Link>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 px-6 bg-zinc-100/50 dark:bg-zinc-900/30 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl text-center">
                    <div className="h-12 w-12 bg-zinc-200 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-4">
                      <Pin size={24} className="text-zinc-400" />
                    </div>
                    <h3 className="text-zinc-900 dark:text-zinc-100 font-bold mb-1">
                      No pains pinned yet
                    </h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-[240px]">
                      Everything is smooth sailing. Pin your PainPoint when it
                      arises.
                    </p>
                  </div>
                )}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
