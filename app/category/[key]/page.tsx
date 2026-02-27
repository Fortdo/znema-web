"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { TITLES } from "@/app/mockTitles";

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
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((title) => (
              <Link
                key={title.id}
                href={`/title/${title.id}`}
                className="group relative overflow-hidden rounded-3xl border border-znema-border/55 bg-znema-surface/70 hover:shadow-[0_0_26px_rgba(250,204,21,0.35)] transition"
              >
                <div className="aspect-[2/3]">
                  <img
                    src={title.thumbnailUrl}
                    alt={title.name}
                    className="h-full w-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-105 transition"
                  />
                </div>

                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[11px] text-znema-yellow-soft/80">{title.category}</div>
                      <div className="mt-1 text-base font-semibold line-clamp-1">{title.name}</div>
                    </div>
                    <div className="h-11 w-11 shrink-0 rounded-full border border-znema-border/70 bg-black/50 grid place-items-center group-hover:bg-znema-yellow group-hover:text-black transition-colors">
                      <span className="text-lg font-bold">▶</span>
                    </div>
                  </div>
                </div>

                <div
                  className="pointer-events-none absolute -inset-x-10 -bottom-8 h-20 bg-[radial-gradient(circle_at_bottom,_rgba(250,204,21,0.45),transparent_65%)] opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
