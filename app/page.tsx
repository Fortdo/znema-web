// app/page.tsx
import Link from "next/link";
import { TITLES } from "@/app/mockTitles";

const ZONES: Array<{
  key: "zmovie"| "zseries" | "zlive";
  label: string;
  subtitle: string;
}> = [
  { key: "zmovie", label: "Z Movie", subtitle: "หนัง · ดูจบในคืนเดียว" },
  { key: "zseries", label: "Z Series", subtitle: "ตอนยาว · ดูต่อเนื่อง" },
  { key: "zlive", label: "Z Live", subtitle: "ถ่ายทอดสด · สดใหม่ทุกวัน" },
];

function pickZoneImage(zone: string) {
  const t = TITLES.find((x) => x.zone === zone);
  return t?.thumbnailUrl || "/znema-logo.png";
}

export default function HomePage() {
  const featured = TITLES[1] || TITLES[0];
  const strip = TITLES.slice(0, 4);

  return (
    <main className="min-h-screen bg-znema-bg text-znema-yellow-soft">
      <div
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,_rgba(250,204,21,0.25),transparent_55%)] opacity-90"
        aria-hidden="true"
      />

      <div className="relative max-w-6xl mx-auto px-4 py-8 lg:py-10 space-y-10">
        {/* HERO แบบเน้นภาพ */}
        <section className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] items-stretch">
          <div className="relative overflow-hidden rounded-3xl border border-znema-border/60 bg-znema-surface/70 shadow-[0_0_35px_rgba(250,204,21,0.25)]">
            <div className="absolute inset-0">
              <img
                src={featured?.thumbnailUrl}
                alt="Znema Featured"
                className="h-full w-full object-cover opacity-65"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-black/30" />
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black to-transparent" />
            </div>

            <div className="relative p-6 sm:p-8 lg:p-10">
              <p className="text-xs text-znema-yellow-soft/80 uppercase tracking-[0.3em]">
                ZNEMA Action
              </p>
              <h1 className="mt-2 text-4xl sm:text-5xl font-extrabold leading-[1.05]">
                ห้องฉายวิดีโอ
                <span className="text-znema-yellow"> มาเสริฟตรงหน้าคุณ</span>
              </h1>

              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/browse"
                  className="inline-flex items-center justify-center rounded-full bg-znema-yellow text-black font-semibold px-6 py-3 text-base hover:bg-znema-yellow-soft transition-colors"
                >
                  เริ่มดูเลย
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center rounded-full border border-znema-border/70 bg-black/40 px-6 py-3 text-base hover:bg-znema-yellow/10 transition-colors"
                >
                  สมัครสมาชิก
                </Link>
              </div>
            </div>
          </div>

          {/* Quick tiles (เน้นภาพ + ตัวหนังสือน้อย) */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {ZONES.map((z) => (
              <Link
                key={z.key}
                href={`/category/${z.key}`}
                className="group relative overflow-hidden rounded-2xl border border-znema-border/50 bg-znema-surface/70 min-h-[140px]"
              >
                <img
                  src={pickZoneImage(z.key)}
                  alt={z.label}
                  className="absolute inset-0 h-full w-full object-cover opacity-70 group-hover:opacity-85 group-hover:scale-105 transition"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/20" />
                <div className="relative p-5">
                  <div className="text-xs uppercase tracking-[0.25em] text-znema-yellow-soft/75">Zone</div>
                  <div className="mt-1 text-2xl font-extrabold text-znema-yellow">{z.label}</div>
                  <div className="mt-1 text-sm text-znema-yellow-soft/85">{z.subtitle}</div>
                  <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold">
                    เข้าไปดู
                    <span className="group-hover:translate-x-0.5 transition-transform">→</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* แถบทางลัดแบบภาพ */}
        <section className="rounded-3xl border border-znema-border/40 bg-znema-surface/60 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg sm:text-xl font-semibold">มาใหม่มาแรง</h2>
            <Link href="/browse" className="text-sm text-znema-yellow hover:underline">
              ดูทั้งหมด
            </Link>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {strip.map((t) => (
              <Link
                key={t.id}
                href={`/title/${t.id}`}
                className="group relative overflow-hidden rounded-2xl border border-znema-border/40 bg-black/40"
              >
                <div className="aspect-video">
                  <img
                    src={t.thumbnailUrl}
                    alt={t.name}
                    className="h-full w-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-105 transition"
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/90 to-transparent">
                  <div className="text-[11px] text-znema-yellow-soft/80">{t.category}</div>
                  <div className="text-sm font-semibold line-clamp-1">{t.name}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
