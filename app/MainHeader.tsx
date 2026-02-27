"use client";

import type React from "react";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/app/AuthContext";

import { useRouter } from "next/navigation";
import { useTrialCountdown } from "@/app/hooks/useTrialCountdown";
import { getTrialRemainingSeconds } from "@/lib/trial";


const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-znema-yellow/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black";

function NavPill({
  href,
  label,
  icon,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={
        "inline-flex items-center gap-2 rounded-full border border-znema-border/40 bg-black/40 px-4 py-2.5 text-base hover:bg-znema-yellow/10 hover:border-znema-border/70 transition-colors " +
        focusRing
      }
      aria-label={label}
    >
      <span className="text-znema-yellow-soft/90">{icon}</span>
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );
}

export default function MainHeader() {
  const { user, logout } = useAuth();
  const trial = useTrialCountdown();
  const [trialSec, setTrialSec] = useState(0);
  const router = useRouter();

  useEffect(() => {
    // โชว์เวลาที่เหลือเฉพาะตอนมี user
    if (!user) return;
    const tick = () => setTrialSec(getTrialRemainingSeconds());
    tick();
    const t = window.setInterval(tick, 10_000);
    return () => window.clearInterval(t);
  }, [user]);

  const trialLabel = useMemo(() => {
    if (trialSec <= 0) return "ทดลองดูฟรี";
    const minutes = Math.max(1, Math.ceil(trialSec / 60));
    return `ทดลองเหลือ ${minutes} นาที`;
  }, [trialSec]);

  const trialHref = trialSec > 0 ? "/browse?trial=1" : "/trial?next=/browse";

  // ✅ ถ้า logout (user=null) ให้ล้าง trialSec ทันที
  useEffect(() => {
    if (!user) setTrialSec(0);
  }, [user]);

  // ✅ อัปเดตเวลาที่เหลือเฉพาะตอนมี user เท่านั้น
  useEffect(() => {
    if (!user) return;

    const tick = () => setTrialSec(getTrialRemainingSeconds());
    tick();
    const t = window.setInterval(tick, 10_000);
    return () => window.clearInterval(t);
  }, [user]);


  const iconClass = "h-5 w-5";

  return (
    <header className="bg-black/85 border-b border-zinc-900/80 sticky top-0 z-50 backdrop-blur">
      <div className="max-w-6xl mx-auto flex items-center justify-between py-4 px-4 sm:px-6">
        <Link href="/" className={"flex items-center gap-3 " + focusRing}>
          <img
            src="/znema-logo.png"
            alt="Znema Action"
            width={140}
            height={40}
            className="h-10 w-auto"
          />
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          <NavPill
            href="/browse"
            label="หมวดหมู่"
            icon={
              <svg
                viewBox="0 0 24 24"
                className={iconClass}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M4 6h16M4 12h10M4 18h16" />
              </svg>
            }
          />

          <NavPill
            href="/billing"
            label="แพ็กเกจสมาชิก"
            icon={
              <svg
                viewBox="0 0 24 24"
                className={iconClass}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M7 7h14v10H7z" />
                <path d="M3 7h4v10H3z" />
                <path d="M7 10h14" />
              </svg>
            }
          />

          {user ? (
            <>
              <NavPill
                href={trial.href}
                label={trial.label}
                icon={
                  <svg viewBox="0 0 24 24" className={iconClass} fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                }
              />
              <NavPill
                href="/account"
                label="บัญชีของฉัน"
                icon={
                  <svg
                    viewBox="0 0 24 24"
                    className={iconClass}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M20 21a8 8 0 0 0-16 0" />
                    <circle cx="12" cy="8" r="4" />
                  </svg>
                }
              />

              <div className="hidden lg:flex items-center gap-2 pl-2">
                <div className="h-11 w-11 rounded-full border border-znema-border/40 overflow-hidden bg-black/50">
                  <img
                    src={"/znema-logo.png"}
                    alt="Profile"
                    className="h-full w-full object-cover opacity-90"
                  />
                </div>
                <div className="leading-tight">
                  <div className="text-sm text-znema-yellow-soft/70">สวัสดี</div>
                  <div className="text-base font-semibold text-znema-yellow-soft">
                    {user.name}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={async () => {
                  await logout();         // รอให้ clear token/state ให้เสร็จก่อน
                  router.replace("/");    // ไปหน้า home
                  router.refresh();       // รีเฟรช route/state ให้ชัวร์
                }}
                className={
                  "inline-flex items-center justify-center rounded-full border border-znema-border/50 bg-black/40 px-4 py-2.5 text-base hover:bg-znema-yellow hover:text-black transition-colors " +
                  focusRing
                }
              >
                ออกจากระบบ
              </button>
            </>
          ) : (
            <>
              <NavPill
                href="/login"
                label="เข้าสู่ระบบ"
                icon={
                  <svg
                    viewBox="0 0 24 24"
                    className={iconClass}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M10 17l5-5-5-5" />
                    <path d="M15 12H3" />
                    <path d="M21 3v18h-8" />
                  </svg>
                }
              />
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
