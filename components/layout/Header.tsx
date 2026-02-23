"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { User as SupabaseUser } from "@supabase/supabase-js";
import {
  User,
  ChevronDown,
  Settings,
  Users,
  LogOut,
  LogIn,
  UserPlus,
} from "lucide-react";

interface HeaderProps {
  user: SupabaseUser | null;
  onLogoutClick: () => void;
}

export default function Header({ user, onLogoutClick }: HeaderProps) {
  // I'm setting up my state and refs here to manage the dropdown menu.
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // I'm listening for outside clicks so I can snap the dropdown shut if I click away.
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="fixed top-0 w-full z-40 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl transition-colors duration-300">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* My brand logo that doubles as a quick escape back home. */}
        <Link
          href="/"
          className="flex items-center gap-2.5 hover:opacity-80 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded-lg"
        >
          <Image
            src="/painpointnbg.svg"
            alt="Logo"
            width={100}
            height={20}
            priority
          />
          <div className="h-4 w-px bg-zinc-300 dark:bg-zinc-700 hidden sm:block"></div>
          <h2 className="text-[10px] tracking-widest text-zinc-400 dark:text-zinc-500 font-bold uppercase mt-0.5 hidden sm:block">
            by Lon
          </h2>
        </Link>

        {/* My profile button! I show my first initial here if I'm logged in, or a generic icon if I'm not. */}
        <div className="flex items-center gap-4">
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className={`flex items-center gap-2.5 p-1.5 pr-3 rounded-full border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500/50 ${
                isDropdownOpen
                  ? "bg-zinc-100 border-zinc-200 dark:bg-zinc-800 dark:border-zinc-700"
                  : "bg-transparent border-transparent hover:bg-zinc-50 hover:border-zinc-200 dark:hover:bg-zinc-800/50 dark:hover:border-zinc-700"
              }`}
            >
              <div className="h-8 w-8 rounded-full bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center text-zinc-600 dark:text-zinc-300 shadow-sm overflow-hidden">
                {user?.email ? (
                  <span className="text-sm font-black uppercase">
                    {user.email.charAt(0)}
                  </span>
                ) : (
                  <User size={16} strokeWidth={2.5} />
                )}
              </div>
              <ChevronDown
                size={14}
                className={`text-zinc-400 transition-transform duration-200 ${
                  isDropdownOpen
                    ? "rotate-180 text-zinc-900 dark:text-white"
                    : ""
                }`}
              />
            </button>

            {/* The actual pop-up menu. I swap out the options based on my auth status. */}
            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200 origin-top-right">
                {user ? (
                  <>
                    {/* Since I'm logged in, I get to see my account details and settings. */}
                    <div className="px-4 py-3 border-b border-zinc-100 dark:border-zinc-800/50 mb-2">
                      <p className="text-[10px] uppercase tracking-widest text-zinc-400 dark:text-zinc-500 font-bold mb-1">
                        Account
                      </p>
                      <p className="text-sm text-zinc-900 dark:text-zinc-100 truncate font-semibold">
                        {user.email}
                      </p>
                    </div>

                    <div className="px-2 space-y-1">
                      <Link
                        href="/profiles/update"
                        onClick={() => setIsDropdownOpen(false)}
                        className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors"
                      >
                        <Settings
                          size={16}
                          className="text-zinc-400 dark:text-zinc-500"
                        />{" "}
                        Update Profile
                      </Link>
                      <Link
                        href="/profiles/new?mode=signup"
                        onClick={() => setIsDropdownOpen(false)}
                        className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors"
                      >
                        <Users
                          size={16}
                          className="text-zinc-400 dark:text-zinc-500"
                        />{" "}
                        Switch Account
                      </Link>
                    </div>

                    <div className="h-px bg-zinc-100 dark:bg-zinc-800/50 my-2" />

                    <div className="px-2">
                      <button
                        onClick={() => {
                          onLogoutClick();
                          setIsDropdownOpen(false);
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2 text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-colors"
                      >
                        <LogOut size={16} className="opacity-80" /> Log out
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="px-2 space-y-1">
                    {/* I'm logged out right now, so I'll just show the sign-in and sign-up links. */}
                    <Link
                      href="/profiles/new?mode=login"
                      onClick={() => setIsDropdownOpen(false)}
                      className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors"
                    >
                      <LogIn
                        size={16}
                        className="text-zinc-400 dark:text-zinc-500"
                      />{" "}
                      Sign In
                    </Link>
                    <Link
                      href="/profiles/new?mode=signup"
                      onClick={() => setIsDropdownOpen(false)}
                      className="w-full flex items-center gap-3 px-3 py-2 text-sm font-bold text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-500/10 rounded-xl transition-colors"
                    >
                      <UserPlus size={16} className="opacity-80" /> Create
                      Account
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
