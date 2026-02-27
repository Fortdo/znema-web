"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/app/AuthContext";
import { trialMeApi, trialStartApi, type TrialMeResponse } from "@/services/trialApi";

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

export function useTrialCountdown(options?: { pollMs?: number }) {
  const { user } = useAuth();
  const pollMs = options?.pollMs ?? 30_000;
  const lastResumeAttemptMsRef = useRef(0);

  const autoResumedRef = useRef(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<TrialMeResponse | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  const untilMsRef = useRef<number | null>(null);
  const tickTimerRef = useRef<number | null>(null);
  const pollTimerRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (tickTimerRef.current) window.clearInterval(tickTimerRef.current);
    if (pollTimerRef.current) window.clearInterval(pollTimerRef.current);
    tickTimerRef.current = null;
    pollTimerRef.current = null;
  };

  const syncFromServer = async () => {
    if (!user) return;
    setLoading(true);
    try {
      let res = await trialMeApi();

      // ✅ ถ้า paused และยังเหลือเวลา -> auto resume
      // ใช้ throttle กันยิงถี่/กัน loop
      if (res.status === "paused" && res.minutesRemaining > 0) {
        const now = Date.now();
        if (now - lastResumeAttemptMsRef.current > 2000) {
          lastResumeAttemptMsRef.current = now;
          try {
            res = await trialStartApi(); // ✅ resume ต่อ
          } catch {
            // ถ้า resume ไม่ได้ ก็ปล่อยให้ paused ต่อไป แล้วค่อยลองใหม่ใน poll รอบหน้า
          }
        }
      }

      setData(res);

      if (res.status === "active" && res.trialUntil) {
        const untilMs = new Date(res.trialUntil).getTime();
        untilMsRef.current = untilMs;
        setSecondsLeft(Math.max(0, Math.floor((untilMs - Date.now()) / 1000)));
      } else {
        untilMsRef.current = null;
        setSecondsLeft(res.minutesRemaining * 60);
      }
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    if (!user) {
      clearTimers();
      setData(null);
      setSecondsLeft(0);
      untilMsRef.current = null;
      lastResumeAttemptMsRef.current = 0;
      return;
    }

    void syncFromServer();

    pollTimerRef.current = window.setInterval(() => void syncFromServer(), pollMs);

    tickTimerRef.current = window.setInterval(() => {
      const untilMs = untilMsRef.current;
      if (!untilMs) return;
      setSecondsLeft(Math.max(0, Math.floor((untilMs - Date.now()) / 1000)));
    }, 1000);

    return () => clearTimers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const label = useMemo(() => {
    if (!user) return "";

    if (!data) return "ทดลองดูฟรี";

    if (data.status === "active") {
      const mm = Math.floor(secondsLeft / 60);
      const ss = secondsLeft % 60;
      return `ทดลองเหลือ ${pad2(mm)}:${pad2(ss)}`;
    }

    if (data.status === "paused") {
      const mm = Math.max(0, Math.ceil(secondsLeft / 60));
      return `ทดลองหยุดอยู่ (${mm} นาที)`;
    }

    if (data.status === "unused") return "เริ่มทดลองดูฟรี";
    if (data.status === "expired") return "Trial หมดแล้ว";

    return "ทดลองดูฟรี";
  }, [data, secondsLeft, user]);

  const href = useMemo(() => {
    // ปุ่มนี้โชว์เฉพาะตอนมี user อยู่แล้ว (ตามเงื่อนไขคุณ)
    if (!data) return "/trial?next=/browse";
    if (data.status === "active") return "/browse?trial=1";
    if (data.status === "paused" || data.status === "unused") return "/trial?next=/browse";
    return "/billing";
  }, [data]);

  return { loading, data, secondsLeft, label, href, refresh: syncFromServer };
}
