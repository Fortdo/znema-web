// app/browse/page.tsx
import Link from "next/link";
import { TITLES } from "@/app/mockTitles";

const CATEGORIES = [
  {
    key: "zmovie",
    label: "Z Movie",
    description: "ภาพยนตร์สำหรับผ่อนคลายยามว่าง",
    hint: "หนังยาว, เรื่องเดี่ยว, ดูจบในคืนเดียว",
  },
  {
    key: "zseries",
    label: "Z Series",
    description: "ซีรีส์หลายตอน ดูต่อเนื่องได้ยาว ๆ",
    hint: "เนื้อหาแบ่งตอน, ต่อเนื่อง, ดูยาว ๆ",
  },
  {
    key: "zlive",
    label: "Z Live",
    description: "ถ่ายทอดสด สดใหม่ทุกวัน",
    hint: "สดใหม่, อัพเดตทุกวัน, เหมือนดูทีวี",
  },
];

export default function BrowsePage() {
  const pickZoneImage = (zone: string) => {
    const t = TITLES.find((x) => x.zone === (zone as any));
    return t?.thumbnailUrl || "/znema-logo.png";
  };

  return (
    <main className="min-h-screen bg-znema-bg text-znema-yellow-soft">
      {/* ชั้นแสงพื้นหลังเบา ๆ */}
      <div
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,_rgba(250,204,21,0.18),transparent_55%)] opacity-90"
        aria-hidden="true"
      />

      {/* เนื้อหาจริง */}
      <div className="relative max-w-6xl mx-auto px-4 py-8 lg:py-10 space-y-10">
        {/* Hero แบบเน้นภาพ (อ่านง่าย + ตัวหนังสือน้อย) */}
        <section className="relative overflow-hidden rounded-3xl border border-znema-border/60 bg-znema-surface/70 shadow-[0_0_35px_rgba(250,204,21,0.25)]">
          <div className="absolute inset-0">
            <img
              src={pickZoneImage("zmovie")}
              alt="Znema Browse"
              className="h-full w-full object-cover opacity-60"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-black/30" />
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black to-transparent" />
          </div>

          <div className="relative p-6 sm:p-8 lg:p-10">
            <p className="text-xs text-znema-yellow-soft/80 uppercase tracking-[0.25em]">ZNEMA BROWSE</p>
            <h1 className="mt-2 text-4xl sm:text-5xl font-extrabold leading-[1.05]">
              เลือกห้องฉาย
              <span className="text-znema-yellow"> ด้วยภาพ</span>
            </h1>
            <p className="mt-3 text-base sm:text-lg text-znema-yellow-soft/85 max-w-2xl">
              แตะที่การ์ดเพื่อเข้าโซนทันที — ออกแบบให้ผู้ใช้เลือกเร็วและอ่านน้อย
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/category/zmovie"
                className="inline-flex items-center justify-center rounded-full bg-znema-yellow text-black text-base font-semibold px-6 py-3 hover:bg-znema-yellow-soft transition-colors"
              >
                เริ่มที่ Z Movie
              </Link>
              <Link
                href="/watch/1"
                className="inline-flex items-center justify-center rounded-full border border-znema-border/70 bg-black/40 text-base px-6 py-3 hover:bg-znema-yellow/10 transition-colors"
              >
                เล่นตัวอย่าง
              </Link>
            </div>
          </div>
        </section>

        {/* หมวดหมู่ */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl sm:text-2xl font-semibold">เลือกโซนห้องฉาย</h2>
            <span className="text-xs text-znema-yellow-soft/75">แตะที่ภาพเพื่อเข้าโซน</span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.key}
                href={`/category/${cat.key}`}
                className="group relative overflow-hidden rounded-3xl border border-znema-border/55 bg-znema-surface/70 min-h-[230px] hover:shadow-[0_0_26px_rgba(250,204,21,0.35)] transition"
              >
                <img
                  src={pickZoneImage(cat.key)}
                  alt={cat.label}
                  className="absolute inset-0 h-full w-full object-cover opacity-70 group-hover:opacity-90 group-hover:scale-105 transition"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10" />

                <div className="relative h-full p-5 flex flex-col justify-end">
                  <div className="text-3xl font-extrabold text-znema-yellow">{cat.label}</div>
                  <div className="mt-1 text-sm text-znema-yellow-soft/85 line-clamp-1">{cat.description}</div>
                  <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold">
                    เข้าห้องฉาย
                    <span className="group-hover:translate-x-0.5 transition-transform">→</span>
                  </div>
                </div>

                <div
                  className="pointer-events-none absolute -inset-x-10 -bottom-8 h-20 bg-[radial-gradient(circle_at_bottom,_rgba(250,204,21,0.45),transparent_65%)] opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
