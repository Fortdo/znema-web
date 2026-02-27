"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useAuth } from "@/app/AuthContext";
import { TITLES } from "@/app/mockTitles";

type BillingCycle = "monthly" | "yearly";

type Plan = {
  key: "free" | "pro" | "enterprise";
  name: string;
  tagline: string;
  monthlyPrice: string;
  yearlyPrice: string;
  accent: "soft" | "strong";
  features: string[];
  cta: string;
  ctaHref: string;
};

function pickImage(i: number) {
  return TITLES?.[i]?.thumbnailUrl || "/znema-logo.png";
}

function Pill({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "px-5 py-2.5 rounded-full border text-sm sm:text-base font-semibold transition-colors",
        active
          ? "bg-znema-yellow text-black border-znema-yellow"
          : "bg-black/40 border-znema-border/60 hover:bg-znema-yellow/10 hover:border-znema-border/80",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function PlanCard({
  plan,
  cycle,
  imageUrl,
  recommended,
}: {
  plan: Plan;
  cycle: BillingCycle;
  imageUrl: string;
  recommended?: boolean;
}) {
  const price = cycle === "monthly" ? plan.monthlyPrice : plan.yearlyPrice;
  const priceSuffix = cycle === "monthly" ? "/เดือน" : "/ปี";

  return (
    <div
      className={[
        "group relative overflow-hidden rounded-3xl border bg-znema-surface/70 transition",
        recommended
          ? "border-znema-yellow/70 shadow-[0_0_28px_rgba(250,204,21,0.35)]"
          : "border-znema-border/55 hover:shadow-[0_0_26px_rgba(250,204,21,0.22)]",
      ].join(" ")}
    >
      {/* background image */}
      <img
        src={imageUrl}
        alt={plan.name}
        className="absolute inset-0 h-full w-full object-cover opacity-55 group-hover:opacity-70 group-hover:scale-105 transition"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/20" />

      {/* badge */}
      {recommended && (
        <div className="absolute left-5 top-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-znema-yellow text-black px-4 py-2 text-sm font-extrabold">
            แนะนำ
            <span className="h-2 w-2 rounded-full bg-black/70" />
          </span>
        </div>
      )}

      <div className="relative p-6 sm:p-7 lg:p-8 flex flex-col h-full">
        <div className="space-y-2">
          <div className="text-xs uppercase tracking-[0.25em] text-znema-yellow-soft/80">PLAN</div>
          <div className="flex items-end justify-between gap-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-znema-yellow">{plan.name}</div>
            <div className="text-right">
              <div className="text-3xl sm:text-4xl font-extrabold text-znema-yellow-soft">{price}</div>
              <div className="text-xs text-znema-yellow-soft/70">{priceSuffix}</div>
            </div>
          </div>
          <div className="text-sm sm:text-base text-znema-yellow-soft/85 line-clamp-2">
            {plan.tagline}
          </div>
        </div>

        {/* features */}
        <div className="mt-5 grid gap-2">
          {plan.features.slice(0, 4).map((f) => (
            <div key={f} className="flex items-center gap-2 text-sm text-znema-yellow-soft/85">
              <span className="h-5 w-5 rounded-full border border-znema-border/60 bg-black/40 grid place-items-center text-znema-yellow">
                ✓
              </span>
              <span className="line-clamp-1">{f}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center gap-3">
          <Link
            href={plan.ctaHref}
            className={[
              "inline-flex items-center justify-center rounded-full px-6 py-3 text-base font-semibold transition-colors",
              recommended
                ? "bg-znema-yellow text-black hover:bg-znema-yellow-soft"
                : "border border-znema-border/70 bg-black/45 hover:bg-znema-yellow/10",
            ].join(" ")}
          >
            {plan.cta}
          </Link>

          <Link
            href="/account"
            className="inline-flex items-center justify-center rounded-full px-5 py-3 text-base border border-znema-border/55 bg-black/35 hover:bg-znema-yellow/10 transition-colors"
          >
            ดูรายละเอียด
          </Link>
        </div>

        {/* bottom glow */}
        <div
          className="pointer-events-none absolute -inset-x-10 -bottom-10 h-28 bg-[radial-gradient(circle_at_bottom,_rgba(250,204,21,0.42),transparent_65%)] opacity-0 group-hover:opacity-100 transition-opacity"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

export default function BillingPage() {
  const { user } = useAuth();
  const [cycle, setCycle] = useState<BillingCycle>("monthly");

  const plans: Plan[] = useMemo(
    () => [
      {
        key: "free",
        name: "Free",
        tagline: "เริ่มใช้งานได้ทันที เหมาะสำหรับทดลองระบบ",
        monthlyPrice: "฿0",
        yearlyPrice: "฿0",
        accent: "soft",
        features: ["ดูคอนเทนต์ตัวอย่าง", "สร้าง My List (ตัวอย่าง)", "รองรับพื้นฐาน", "เหมาะกับเดโม/พรีเซนต์"],
        cta: user ? "ใช้งานต่อ" : "เริ่มต้น",
        ctaHref: user ? "/browse" : "/login?next=/billing",
      },
      {
        key: "pro",
        name: "Pro",
        tagline: "ประสบการณ์เต็มรูปแบบ กดง่าย ดูง่าย เน้นภาพเหมือนสตรีมมิ่งจริง",
        monthlyPrice: "฿199",
        yearlyPrice: "฿1,990",
        accent: "strong",
        features: ["ไม่มีโฆษณา (ตัวอย่าง)", "คุณภาพสูงสุด (ตัวอย่าง)", "สิทธิ์ดูต่อเนื่อง", "รองรับหลายอุปกรณ์"],
        cta: user ? "อัปเกรด" : "เลือกแพ็กเกจ",
        ctaHref: user ? "/account" : "/login?next=/billing",
      },
      {
        key: "enterprise",
        name: "Enterprise",
        tagline: "สำหรับองค์กร จัดการผู้ใช้/สิทธิ์ และคอนเทนต์ได้มากขึ้น",
        monthlyPrice: "ติดต่อเรา",
        yearlyPrice: "ติดต่อเรา",
        accent: "soft",
        features: ["ผู้ใช้หลายระดับสิทธิ์", "จัดการคอนเทนต์ (ตัวอย่าง)", "รายงานการใช้งาน", "SLA/Support"],
        cta: "ติดต่อทีมงาน",
        ctaHref: "/account",
      },
    ],
    [user]
  );

  const heroImage = pickImage(2);

  return (
    <main className="min-h-screen bg-znema-bg text-znema-yellow-soft">
      <div
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,_rgba(250,204,21,0.22),transparent_55%)] opacity-90"
        aria-hidden="true"
      />

      {/* HERO */}
      <section className="relative border-b border-zinc-900/80">
        <div className="relative max-w-6xl mx-auto px-4 pt-8 pb-8 lg:pt-10 lg:pb-10">
          <div className="absolute inset-0 -z-10">
            <img src={heroImage} alt="Billing" className="h-full w-full object-cover opacity-40" />
            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/30" />
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black to-transparent" />
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs text-znema-yellow-soft/80 uppercase tracking-[0.3em]">ZNEMA BILLING</p>
              <h1 className="mt-2 text-4xl sm:text-5xl font-extrabold leading-[1.05]">
                แพ็กเกจสมาชิก
                <span className="text-znema-yellow"> แบบเน้นภาพ</span>
              </h1>
              <p className="mt-3 text-base sm:text-lg text-znema-yellow-soft/85 max-w-2xl">
                เลือกแพ็กได้เร็วด้วยการ์ดภาพขนาดใหญ่ เหมาะสำหรับผู้ใช้ทั่วไปและงานพรีเซนต์
              </p>

              {/* cycle toggle */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2 rounded-full border border-znema-border/60 bg-black/35 p-1">
                  <Pill active={cycle === "monthly"} onClick={() => setCycle("monthly")}>
                    รายเดือน
                  </Pill>
                  <Pill active={cycle === "yearly"} onClick={() => setCycle("yearly")}>
                    รายปี
                  </Pill>
                </div>

                <Link
                  href="/browse"
                  className="inline-flex items-center justify-center rounded-full border border-znema-border/60 bg-black/35 px-6 py-3 text-base hover:bg-znema-yellow/10 transition-colors"
                >
                  ไปดูคอนเทนต์
                </Link>
              </div>
            </div>

            {/* account status */}
            <div className="rounded-3xl border border-znema-border/55 bg-znema-surface/70 p-5 sm:p-6 min-w-[260px]">
              <div className="text-xs uppercase tracking-[0.25em] text-znema-yellow-soft/75">STATUS</div>
              <div className="mt-2 text-lg font-semibold">
                {user ? (
                  <>
                    สวัสดี <span className="text-znema-yellow">{user.name}</span>
                  </>
                ) : (
                  <>ยังไม่ได้เข้าสู่ระบบ</>
                )}
              </div>
              <div className="mt-1 text-sm text-znema-yellow-soft/80">
                {user ? "สถานะสมาชิก: Free (ตัวอย่าง)" : "เข้าสู่ระบบเพื่อเลือก/จัดการแพ็กเกจ"}
              </div>

              <div className="mt-4 flex gap-3">
                {user ? (
                  <Link
                    href="/account"
                    className="inline-flex items-center justify-center rounded-full bg-znema-yellow text-black font-semibold px-5 py-2.5 text-sm hover:bg-znema-yellow-soft transition-colors"
                  >
                    จัดการบัญชี
                  </Link>
                ) : (
                  <Link
                    href="/login?next=/billing"
                    className="inline-flex items-center justify-center rounded-full bg-znema-yellow text-black font-semibold px-5 py-2.5 text-sm hover:bg-znema-yellow-soft transition-colors"
                  >
                    เข้าสู่ระบบ
                  </Link>
                )}

                <Link
                  href="/register"
                  className="inline-flex items-center justify-center rounded-full border border-znema-border/60 bg-black/35 px-5 py-2.5 text-sm hover:bg-znema-yellow/10 transition-colors"
                >
                  สมัครสมาชิก
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PLANS */}
      <section className="relative max-w-6xl mx-auto px-4 py-8 lg:py-10 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl sm:text-2xl font-semibold">เลือกแพ็กเกจ</h2>
          <div className="text-xs text-znema-yellow-soft/70">
            หมายเหตุ: ปุ่ม/ราคาเป็นตัวอย่างเพื่อทำ UI/UX
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <PlanCard plan={plans[0]} cycle={cycle} imageUrl={pickImage(0)} />
          <PlanCard plan={plans[1]} cycle={cycle} imageUrl={pickImage(3)} recommended />
          <PlanCard plan={plans[2]} cycle={cycle} imageUrl={pickImage(5)} />
        </div>

        {/* Bottom CTA strip (ภาพ+ปุ่มใหญ่) */}
        <div className="relative overflow-hidden rounded-3xl border border-znema-border/55 bg-znema-surface/70">
          <img
            src={pickImage(6)}
            alt="CTA"
            className="absolute inset-0 h-full w-full object-cover opacity-45"
          />
        </div>
      </section>
    </main>
  );
}
