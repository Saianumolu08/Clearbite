"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { User } from "@/lib/types";

type UserContextValue = {
  user: User | null;
  loading: boolean;
  error: string | null;
  updateName: (name: string) => Promise<void>;
  refresh: () => Promise<void>;
};

const UserContext = createContext<UserContextValue | undefined>(undefined);

const STORAGE_KEY = "clearbite_user_id";

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showWelcome, setShowWelcome] = useState(false);
  const [nameInput, setNameInput] = useState("");

  const init = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const existingId = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: existingId || undefined }),
      });
      if (!res.ok) throw new Error("Failed to initialize user");
      const data = await res.json();
      const u = data.user as User;
      localStorage.setItem(STORAGE_KEY, u.id);
      setUser(u);
      setNameInput(u.displayName);
      if (!existingId) {
        setShowWelcome(true);
      }
    } catch (e) {
      console.error(e);
      setError("Could not connect to the user service. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    init();
  }, [init]);

  const updateName = useCallback(async (name: string) => {
    if (!user) return;
    const res = await fetch(`/api/users/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ displayName: name }),
    });
    if (!res.ok) throw new Error("Failed to update name");
    const data = await res.json();
    setUser(data.user as User);
  }, [user]);

  const saveWelcome = async () => {
    const trimmed = nameInput.trim();
    if (trimmed.length >= 2 && user) {
      try {
        await updateName(trimmed);
      } catch (e) {
        console.error(e);
      }
    }
    setShowWelcome(false);
  };

  return (
    <UserContext.Provider value={{ user, loading, error, updateName, refresh: init }}>
      {children}
      {showWelcome && user && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-900/50 p-4 sm:items-center">
          <div className="w-full max-w-md animate-fade-up rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center gap-3">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-bold text-white"
                style={{ backgroundColor: `hsl(${user.avatarHue} 70% 45%)` }}
              >
                {user.displayName.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-medium text-emerald-700">Welcome to ClearBite</p>
                <h2 className="text-xl font-semibold text-slate-900">Let&apos;s personalize your experience</h2>
              </div>
            </div>
            <p className="mb-4 text-sm text-slate-600">
              Scan food and drink products to see safety ratings, ingredient insights, and keep your history for next time. What should we call you?
            </p>
            <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="displayName">
              Display name
            </label>
            <input
              id="displayName"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="mb-4 w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 outline-none ring-emerald-500 focus:border-emerald-500 focus:ring-2"
              placeholder="Your name"
              maxLength={40}
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowWelcome(false)}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 font-semibold text-slate-700 hover:bg-slate-50"
              >
                Skip
              </button>
              <button
                onClick={saveWelcome}
                className="flex-1 rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-emerald-700"
              >
                Get started
              </button>
            </div>
            <p className="mt-3 text-center text-xs text-slate-500">
              Your profile and scan history are saved for this browser so you can pick up where you left off.
            </p>
          </div>
        </div>
      )}
      {error && !loading && (
        <div className="fixed bottom-24 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-xl bg-red-600 px-4 py-3 text-sm text-white shadow-lg sm:bottom-6">
          {error}
        </div>
      )}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
}
