"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  clearStoredUser,
  clearToken,
  getStoredUser,
  getToken,
  setStoredUser,
  setToken,
  type StoredUser,
} from "@/lib/znemaAuthStorage";
import { meApi } from "@/services/authApi";
import { endTrial } from "@/lib/trial";
import { trialPauseApi } from "@/services/trialApi";
import { useRouter } from "next/navigation";

type User = StoredUser;

type AuthContextValue = {
  user: User | null;
  token: string | null;
  isHydrated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  refreshMe: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [tokenState, setTokenState] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setUser(getStoredUser());
    setTokenState(getToken());
    setIsHydrated(true);
  }, []);

  async function refreshMe() {
    const token = getToken();
    if (!token) return;

    try {
      const res = await meApi();
      setUser(res.user as any);
      setStoredUser(res.user as any);
    } catch {
      logout();
    }
  }

  useEffect(() => {
    if (!isHydrated) return;
    if (tokenState && !user) refreshMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHydrated, tokenState]);

  function login(userData: User, accessToken: string) {
    setUser(userData);
    setStoredUser(userData);
    setTokenState(accessToken);
    setToken(accessToken);
  }

  async function logout() {
    try {
    // ✅ ต้องเรียกก่อน clear token เพราะต้องใช้ auth header
    await trialPauseApi();
  } catch {
    // ไม่เป็นไร ถ้า api ล่มก็ยัง logout ได้
  }
    setUser(null);
    setTokenState(null);
    clearStoredUser();
    clearToken();
    endTrial();
    setUser(null);

    router.replace("/");
    router.refresh();
  }

  const value = useMemo<AuthContextValue>(
    () => ({ user, token: tokenState, isHydrated, login, logout, refreshMe }),
    [user, tokenState, isHydrated]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
