"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { TITLES } from "@/app/mockTitles";
import { PosterCard } from "@/app/components/ui/PosterCard"; // ✨ 1. นำเข้า PosterCard

const CATEGORY_CONFIG: Record<string, { label: string; description: string }> = {
  zmovie: { label: "Z Movie", description: "ภาพยนตร์ทั่วไป" },
  zseries: { label: "Z Series", description: "ซีรีส์ตอนยาว" },
};

type RouteParams = { key: string };

export default function CategoryPage() {
  const params = useParams<RouteParams>();
  const key = params.key;

  const config = CATEGORY_CONFIG[key] ?? { label: "ไม่รู้จักหมวดหมู่นี้", description: "" };

  const items = TITLES.filter((t) => t.zone === key);
  const heroImage = items[0]?.thumbnailUrl || "/znema-logo.png";

  return (
    <main className="min-h-screen bg-znema-bg text-znema-yellow-soft">
      <div
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,_rgba(250,204,21,0.25),transparent_55%)] opacity-90"
        aria-hidden="true"
      />

      {/* HERO แบบภาพ */}
      <section className="relative border-b border-zinc-900/80">
        <div className="relative max-w-6xl mx-auto px-4 pt-8 pb-8 lg:pt-10 lg:pb-10">
          <div className="absolute inset-0 -z-10">
            <img src={heroImage} alt={config.label} className="h-full w-full object-cover opacity-40" />
            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/30" />
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black to-transparent" />
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs text-znema-yellow-soft/80 uppercase tracking-[0.25em]">CATEGORY</p>
              <h1 className="mt-2 text-4xl sm:text-5xl font-extrabold leading-[1.05] text-znema-yellow">
                {config.label}
              </h1>
              {config.description && (
                <p className="mt-2 text-base sm:text-lg text-znema-yellow-soft/85">{config.description}</p>
              )}
            </div>

            <Link
              href="/browse"
              className="inline-flex items-center justify-center rounded-full border border-znema-border/70 bg-black/40 px-6 py-3 text-base hover:bg-znema-yellow/10 transition-colors"
            >
              ← กลับไปเลือกโซน
            </Link>
          </div>
        </div>
      </section>

      {/* เนื้อหาหลัก */}
      <section className="relative max-w-6xl mx-auto px-4 py-8">
        {items.length === 0 ? (
          <div className="rounded-3xl border border-znema-border/50 bg-znema-surface/70 p-6 text-center">
            <p className="text-base text-znema-yellow-soft/85">ยังไม่มีวิดีโอในหมวดนี้</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {/* ✨ 2. เรียกใช้ PosterCard วนลูปสร้างการ์ด */}
            {items.map((title) => (
              <PosterCard
                key={title.id}
                id={title.id}
                href={`/title/${title.id}`}
                title={title.name}
                imageUrl={title.thumbnailUrl || title.posterUrl}
                zone={title.category}
                year={title.year}
                // ถ้าอยากใส่ปุ่ม Play แบบเดิมไว้ตรงมุมขวาล่าง สามารถส่งผ่าน footerRight ได้เลยแบบนี้ครับ
                footerRight={
                  <div className="h-9 w-9 shrink-0 rounded-full border border-znema-border/70 bg-black/50 grid place-items-center group-hover:bg-znema-yellow group-hover:text-black transition-colors">
                    <span className="text-sm font-bold">▶</span>
                  </div>
                }
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}