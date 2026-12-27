"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authClient, betterAuthEnabled } from "@/lib/auth-client";
import { api } from "@/lib/api";

const AuthContext = createContext(null);

// Examiner test account for demo mode (documented in the README). When
// BetterAuth is enabled, register this same account once so it exists in MongoDB.
export const EXAMINER = {
  name: "Examiner",
  email: "examiner@studiospace.com",
  password: "Examiner@123",
  image: "https://i.pravatar.cc/150?img=12",
};

async function mintApiToken(user) {
  // Ask the Express API to set its JWT HTTPOnly cookie. With BetterAuth on,
  // first get a signed assertion from our own server route.
  try {
    if (betterAuthEnabled) {
      const res = await fetch("/api/token", { method: "POST" });
      if (res.ok) {
        const assertion = await res.json();
        await api.post("/api/auth/token", assertion);
        return;
      }
    }
    await api.post("/api/auth/token", { email: user.email, name: user.name });
  } catch {
    // The API may be asleep (free hosting) — pages still render, and the next
    // protected action will surface a toast if the token is missing.
  }
}

function readDemoUsers() {
  try { return JSON.parse(localStorage.getItem("ss-users") || "[]"); } catch { return []; }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        if (betterAuthEnabled) {
          const { data } = await authClient.getSession();
          if (data?.user) {
            const u = { name: data.user.name, email: data.user.email, image: data.user.image };
            setUser(u);
            await mintApiToken(u);
          }
        } else {
          const saved = localStorage.getItem("ss-user");
          if (saved) {
            const u = JSON.parse(saved);
            setUser(u);
            await mintApiToken(u);
          }
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persistDemo = (u) => {
    localStorage.setItem("ss-user", JSON.stringify(u));
    setUser(u);
  };

  const register = useCallback(async ({ name, email, photo, password }) => {
    if (betterAuthEnabled) {
      const { error } = await authClient.signUp.email({
        name, email, password, image: photo || undefined,
      });
      if (error) throw new Error(error.message || "Registration failed");
      return;
    }
    const users = readDemoUsers();
    if (users.some((u) => u.email === email) || email === EXAMINER.email) {
      throw new Error("An account with this email already exists. Please log in.");
    }
    users.push({ name, email, image: photo, password });
    localStorage.setItem("ss-users", JSON.stringify(users));
  }, []);

  const login = useCallback(async ({ email, password }) => {
    if (betterAuthEnabled) {
      const { data, error } = await authClient.signIn.email({ email, password });
      if (error) throw new Error(error.message || "Invalid email or password");
      const u = { name: data.user.name, email: data.user.email, image: data.user.image };
      setUser(u);
      await mintApiToken(u);
      return u;
    }
    const match =
      email === EXAMINER.email && password === EXAMINER.password
        ? EXAMINER
        : readDemoUsers().find((u) => u.email === email && u.password === password);
    if (!match) throw new Error("Invalid email or password");
    const u = { name: match.name, email: match.email, image: match.image };
    persistDemo(u);
    await mintApiToken(u);
    return u;
  }, []);

  const loginWithGoogle = useCallback(async () => {
    if (betterAuthEnabled) {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      });
      if (error) throw new Error(error.message || "Google sign-in failed");
      return null;
    }
    const u = {
      name: "Demo Creator",
      email: "creator@studiospace.com",
      image: "https://i.pravatar.cc/150?img=32",
    };
    persistDemo(u);
    await mintApiToken(u);
    return u;
  }, []);

  const updateProfile = useCallback(async ({ name, image }) => {
    if (betterAuthEnabled) {
      const { data, error } = await authClient.updateUser({ name, image });
      if (error) throw new Error(error.message || "Profile update failed");
      const updated = data?.user || {};
      const u = {
        name: updated.name || name,
        email: updated.email || user?.email,
        image: updated.image ?? image,
      };
      setUser(u);
      await mintApiToken(u);
      return u;
    }
    const u = { ...user, name, image };
    persistDemo(u);
    const users = readDemoUsers().map((entry) =>
      entry.email === u.email ? { ...entry, name, image } : entry
    );
    localStorage.setItem("ss-users", JSON.stringify(users));
    await mintApiToken(u);
    return u;
  }, [user]);

  const logout = useCallback(async () => {
    try { if (betterAuthEnabled) await authClient.signOut(); } catch { /* ignore */ }
    try { await api.post("/api/auth/logout"); } catch { /* ignore */ }
    localStorage.removeItem("ss-user");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, register, login, loginWithGoogle, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
