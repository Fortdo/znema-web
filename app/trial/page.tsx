"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/app/AuthContext";
import { trialStartApi } from "@/services/trialApi";

function safeNext(raw: string | null) {
  if (!raw) return "/browse";
  return raw.startsWith("/") ? raw : "/browse";
}

export default function TrialPage() {
  const router = useRouter();
  const sp = useSearchParams();
  const { user } = useAuth();

  const next = safeNext(sp.get("next"));

  useEffect(() => {
    if (!user) {
      const back = `/trial?next=${encodeURIComponent(next)}`;
      router.replace(`/register?next=${encodeURIComponent(back)}`);
      return;
    }

    (async () => {
      await trialStartApi();      // ✅ server จะเริ่ม/หรือ resume ต่อเวลาเดิม
      router.replace(next);
    })();
  }, [router, next, user]);
  return (
    <main className="min-h-screen bg-black flex items-center justify-center px-6">
      <div className="text-center">
        <div className="text-znema-yellow-soft text-2xl font-semibold">
          กำลังเริ่มโหมดทดลองใช้งาน…
        </div>
        <div className="text-zinc-400 mt-2">พาไปหน้ารับชมทันที</div>
      </div>
    </main>
  );
}
