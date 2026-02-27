"use client";

import { useEffect, useState } from "react"; // ✨ 1. เพิ่ม useState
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
  
  // ✨ 2. สร้าง State สำหรับเก็บข้อความ Error
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const next = safeNext(sp.get("next"));

  useEffect(() => {
    if (!user) {
      const back = `/trial?next=${encodeURIComponent(next)}`;
      router.replace(`/register?next=${encodeURIComponent(back)}`);
      return;
    }

    (async () => {
      // ✨ 3. ครอบการเรียก API ด้วย try...catch
      try {
        await trialStartApi();      // ✅ server จะเริ่ม/หรือ resume ต่อเวลาเดิม
        router.replace(next);
      } catch (error: any) {
        console.error("Trial Start Error:", error.message);
        setErrorMsg(error.message); // เก็บ Error ไปโชว์ใน UI
      }
    })();
  }, [router, next, user]);

  return (
    <main className="min-h-screen bg-black flex items-center justify-center px-6 text-znema-yellow-soft">
      {/* ✨ 4. ถ้ามี Error ให้โชว์กล่องข้อความเตือน */}
      {errorMsg ? (
        <div className="text-center rounded-3xl border border-red-500/50 bg-zinc-900/50 p-8 max-w-md w-full shadow-2xl">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-red-500">ไม่สามารถเริ่มได้</h2>
          <p className="mt-3 text-base text-zinc-300">
            {errorMsg === "Trial already used" 
              ? "คุณได้ใช้สิทธิ์ทดลองดูฟรีสำหรับบัญชีนี้ไปแล้วครับ" 
              : errorMsg}
          </p>
          <div className="mt-8 flex justify-center gap-3">
             <button 
               onClick={() => router.push("/billing")} 
               className="rounded-full bg-znema-yellow px-6 py-3 text-black font-semibold hover:brightness-110 transition"
             >
               ดูแพ็กเกจ
             </button>
             <button 
               onClick={() => router.push("/browse")} 
               className="rounded-full border border-zinc-700 bg-black/40 px-6 py-3 hover:bg-zinc-800 transition text-zinc-300"
             >
               กลับหน้าหลัก
             </button>
          </div>
        </div>
      ) : (
        // UI เดิมตอนกำลังโหลด
        <div className="text-center">
          <div className="text-znema-yellow-soft text-2xl font-semibold">
            กำลังเริ่มโหมดทดลองใช้งาน…
          </div>
          <div className="text-zinc-400 mt-2">พาไปหน้ารับชมทันที</div>
        </div>
      )}
    </main>
  );
}