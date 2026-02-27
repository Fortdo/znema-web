"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { loginApi } from "@/services/authApi";
import { useAuth } from "@/app/AuthContext";
import { TITLES } from "@/app/mockTitles";

export default function LoginClient() {
  const router = useRouter();
  const sp = useSearchParams();
  const next = sp.get("next") || "/browse";

  const { user, login, isHydrated } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isHydrated) return;
    if (user) router.replace(next);
  }, [isHydrated, user, router, next]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError("กรุณากรอกข้อมูลให้ครบทุกช่อง");
      return;
    }

    setLoading(true);
    try {
      const res = await loginApi({ email, password });
      login(res.user as any, res.accessToken);
      router.replace(next);
    } catch (e: any) {
      setError(e?.message || "เข้าสู่ระบบไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-znema-bg text-znema-yellow-soft">
      <div
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,_rgba(250,204,21,0.25),transparent_55%)] opacity-90"
        aria-hidden="true"
      />

      <div className="relative max-w-6xl mx-auto px-4 py-10">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] items-stretch">
          {/* ซ้าย: ภาพ */}
          <section className="hidden lg:block relative overflow-hidden rounded-3xl border border-znema-border/60 bg-znema-surface/70 shadow-[0_0_35px_rgba(250,204,21,0.25)]">
            <div className="absolute inset-0">
              <img
                src={TITLES[1]?.thumbnailUrl || "/znema-logo.png"}
                alt="Znema Login"
                className="h-full w-full object-cover opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-black/30" />
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black to-transparent" />
            </div>

            <div className="relative p-10">
              <p className="text-xs text-znema-yellow-soft/80 uppercase tracking-[0.3em]">ZNEMA LOGIN</p>
              <h1 className="mt-2 text-5xl font-extrabold leading-[1.05]">
                กลับมา
                <span className="text-znema-yellow"> ดูต่อ</span>
              </h1>
              <p className="mt-4 text-lg text-znema-yellow-soft/85 max-w-xl">
                เข้าสู่ระบบเพื่อกลับมาดูวิดีโอโปรดของคุณหรือติดตามเนื้อหาใหม่ ๆ จาก Znema Action
              </p>

              <div className="mt-8 grid grid-cols-2 gap-4">
                {TITLES.slice(0, 4).map((t) => (
                  <div
                    key={t.id}
                    className="relative overflow-hidden rounded-2xl border border-znema-border/40 bg-black/40"
                  >
                    <div className="aspect-video">
                      <img src={t.thumbnailUrl} alt={t.name} className="h-full w-full object-cover opacity-85" />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/90 to-transparent">
                      <div className="text-xs font-semibold line-clamp-1">{t.name}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ขวา: ฟอร์ม */}
          <section className="w-full">
            <div className="bg-znema-surface/95 border border-znema-border/70 rounded-3xl shadow-[0_0_24px_rgba(250,204,21,0.35)] px-6 py-7 sm:px-8 sm:py-8">
              <div className="mb-6 space-y-2">
                <p className="text-xs text-znema-yellow-soft/80 uppercase tracking-[0.3em]">SIGN IN</p>
                <h1 className="text-3xl sm:text-4xl font-extrabold">เข้าสู่ระบบ</h1>
                <p className="text-base text-znema-yellow-soft/85">ใช้บัญชีของคุณเพื่อเข้าใช้งาน Znema Action</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="email" className="block text-base font-medium mb-2 text-znema-yellow-soft">
                    อีเมล
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full rounded-2xl bg-black/60 border border-znema-border/70 px-4 py-3 text-base outline-none focus:ring-2 focus:ring-znema-yellow focus:border-znema-yellow"
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </div>

                <div>
                  <label htmlFor="password" className="block text-base font-medium mb-2 text-znema-yellow-soft">
                    รหัสผ่าน
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full rounded-2xl bg-black/60 border border-znema-border/70 px-4 py-3 text-base outline-none focus:ring-2 focus:ring-znema-yellow focus:border-znema-yellow"
                    placeholder="••••••••"
                    autoComplete="current-password"
                  />
                </div>

                {error && <p className="text-xs text-red-400 mt-1 text-center">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 inline-flex items-center justify-center rounded-full bg-znema-yellow text-black font-semibold py-3 text-base hover:bg-znema-yellow-soft transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
                </button>
              </form>

              <p className="text-sm text-znema-yellow-soft/80 mt-5 text-center">
                ยังไม่มีบัญชี?{" "}
                <Link href="/register" className="text-znema-yellow underline underline-offset-2 hover:text-znema-yellow-soft">
                  สมัครสมาชิก
                </Link>
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
