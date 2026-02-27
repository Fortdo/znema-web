"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { useAuth } from "@/app/AuthContext";
import { getTitleApi, listTitlesApi, type Title } from "@/services/titlesApi";
import { addToMyListApi } from "@/services/myListApi";
import { getProgressApi, upsertProgressApi } from "@/services/progressApi";
import { trialMeApi } from "@/services/trialApi";

import ZnemaPlayer from "@/app/components/ZnemaPlayer";

function fmtRemain(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  return `${m}:${String(r).padStart(2, "0")}`;
}

export default function WatchPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, isHydrated } = useAuth();

  const [title, setTitle] = useState<Title | null>(null);
  const [related, setRelated] = useState<Title[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [initialTimeSec, setInitialTimeSec] = useState<number | undefined>(undefined);
  const [toast, setToast] = useState<string | null>(null);

  // ✅ Gate: ต้อง login + trial active
  const [gateLoading, setGateLoading] = useState(true);
  const [trialActive, setTrialActive] = useState(false);
  const [trialUntilMs, setTrialUntilMs] = useState<number | null>(null);
  const [trialSec, setTrialSec] = useState(0);

  const canWatch = !!user && trialActive;

  function pushToast(msg: string) {
    setToast(msg);
    window.clearTimeout((pushToast as any)._t);
    (pushToast as any)._t = window.setTimeout(() => setToast(null), 2200);
  }

  // ✅ Redirect ถ้ายังไม่ login
  useEffect(() => {
    if (!isHydrated) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(`/watch/${id}`)}`);
    }
  }, [isHydrated, user, router, id]);

  // ✅ ตรวจ trial จาก server (/api/trial/me)
  useEffect(() => {
    let alive = true;
    async function check() {
      if (!isHydrated) return;
      if (!user) return; // ยังไม่ login -> เด้งไปแล้ว

      try {
        setGateLoading(true);
        const me = await trialMeApi();

        if (!alive) return;

        setTrialActive(!!me.isTrialActive);

        // ใช้ trialUntil จาก server เพื่อทำ countdown
        if (me.trialUntil) {
          const ms = Date.parse(me.trialUntil);
          setTrialUntilMs(Number.isFinite(ms) ? ms : null);
        } else {
          setTrialUntilMs(null);
        }
      } catch (e: any) {
        if (!alive) return;
        // ถ้า api มีปัญหา ให้ถือว่า "ยังดูไม่ได้" เพื่อความปลอดภัย
        setTrialActive(false);
        setTrialUntilMs(null);
      } finally {
        if (!alive) return;
        setGateLoading(false);
      }
    }

    check();
    return () => {
      alive = false;
    };
  }, [isHydrated, user, id]);

  // countdown จาก trialUntilMs
  useEffect(() => {
    if (!trialUntilMs) {
      setTrialSec(0);
      return;
    }
    const tick = () => setTrialSec(Math.max(0, Math.floor((trialUntilMs - Date.now()) / 1000)));
    tick();
    const t = window.setInterval(tick, 10_000);
    return () => window.clearInterval(t);
  }, [trialUntilMs]);

  // โหลดข้อมูล title/related/progress (หลัง login แล้ว)
  useEffect(() => {
    let alive = true;

    async function load() {
      if (!user) return; // ต้อง login ก่อนค่อยโหลด
      try {
        setLoading(true);
        setError(null);

        const data = await getTitleApi(id);
        if (!alive) return;
        setTitle(data);

        const rel = await listTitlesApi({ zone: data.zone, limit: 12, excludeId: id });
        if (!alive) return;
        setRelated(rel.items || []);

        try {
          const prog = await getProgressApi(id);
          if (!alive) return;
          if (prog?.positionSec && prog.positionSec > 1) {
            setInitialTimeSec(Math.max(0, prog.positionSec - 2));
          }
        } catch {
          // ignore
        }
      } catch (e: any) {
        if (!alive) return;
        setError(e?.message || "โหลดข้อมูลไม่สำเร็จ");
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    }

    load();
    return () => {
      alive = false;
    };
  }, [id, user]);

  const badges = useMemo(() => {
    const arr: string[] = [];
    if (title?.year) arr.push(String(title.year));
    if (title?.zone) arr.push(String(title.zone));
    return arr;
  }, [title?.year, title?.zone]);

  async function handleAddToMyList() {
    if (!user) {
      pushToast("ต้องเข้าสู่ระบบก่อน");
      router.push(`/login?next=${encodeURIComponent(`/watch/${id}`)}`);
      return;
    }
    if (!title) return;

    try {
      await addToMyListApi(title.id);
      pushToast("เพิ่มใน My List แล้ว");
    } catch (e: any) {
      pushToast(e?.message || "เพิ่มไม่สำเร็จ");
    }
  }

  // ---------- UI States ----------
  if (!isHydrated) {
    return <main className="min-h-screen bg-znema-bg" />;
  }

  // ระหว่างเช็ค gate หรือโหลดข้อมูล
  if (gateLoading || loading) {
    return (
      <main className="min-h-screen bg-znema-bg text-znema-yellow-soft">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="h-12 w-56 rounded-full bg-white/10 animate-pulse" />
          <div className="mt-4 aspect-video w-full rounded-3xl border border-znema-border/40 bg-black/60 animate-pulse" />
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <div className="h-40 rounded-3xl border border-znema-border/40 bg-white/5 animate-pulse" />
            <div className="h-40 rounded-3xl border border-znema-border/40 bg-white/5 animate-pulse" />
          </div>
        </div>
      </main>
    );
  }

  // ถ้า login แล้ว แต่ trial ยังไม่ active → ล็อกหน้าไว้
  if (user && !trialActive) {
    return (
      <main className="min-h-screen bg-znema-bg text-znema-yellow-soft">
        <div className="pointer-events-none fixed inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(900px_450px_at_12%_12%,rgba(255,235,120,0.10),transparent_65%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(900px_450px_at_88%_12%,rgba(255,235,120,0.07),transparent_70%)]" />
        </div>

        <div className="max-w-4xl mx-auto px-4 py-10">
          <div className="rounded-3xl border border-znema-border/55 bg-black/40 p-8">
            <div className="text-2xl sm:text-3xl font-extrabold tracking-tight">ต้องเริ่มทดลองดูฟรีก่อน 🎟️</div>
            <div className="mt-2 text-znema-yellow-soft/70">
              กดปุ่มด้านล่างเพื่อเริ่มโหมดทดลอง แล้วระบบจะพากลับมาหน้านี้อัตโนมัติ
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={`/trial?next=${encodeURIComponent(`/watch/${id}`)}`}
                className="inline-flex items-center gap-2 rounded-full bg-znema-yellow px-6 py-3 text-black font-semibold hover:brightness-110 active:scale-[0.99] transition"
              >
                เริ่มทดลองดูฟรี
              </Link>

              <Link
                href="/billing"
                className="inline-flex items-center gap-2 rounded-full border border-znema-border/60 bg-black/40 px-6 py-3 hover:bg-znema-yellow/10 transition"
              >
                ดูแพ็กเกจ (อนาคตใช้ Subscription)
              </Link>

              <Link
                href="/browse"
                className="inline-flex items-center gap-2 rounded-full border border-znema-border/60 bg-black/40 px-6 py-3 hover:bg-znema-yellow/10 transition"
              >
                กลับไปหมวดหมู่
              </Link>
            </div>

            <div className="mt-6 rounded-2xl border border-znema-border/40 bg-black/30 p-4 text-xs text-znema-yellow-soft/60">
              * เวลา Trial จะถูกบันทึกฝั่งเซิร์ฟเวอร์ และกลับมานับต่อได้ (ไม่รีเซ็ตจากการ logout/login)
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (error || !title) {
    return (
      <main className="min-h-screen bg-znema-bg text-znema-yellow-soft">
        <div className="max-w-6xl mx-auto px-4 py-10">
          <div className="rounded-3xl border border-znema-border/50 bg-black/40 p-8">
            <div className="text-2xl font-bold">เกิดข้อผิดพลาด</div>
            <div className="mt-2 text-znema-yellow-soft/70">{error || "ไม่พบวิดีโอนี้"}</div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/browse"
                className="rounded-full border border-znema-border/60 bg-black/40 px-6 py-3 hover:bg-znema-yellow/10 transition"
              >
                ไปหน้าหมวดหมู่
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // ---------- Allowed (trialActive) ----------
  return (
    <main className="min-h-screen bg-znema-bg text-znema-yellow-soft">
      {/* subtle background */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(900px_450px_at_12%_12%,rgba(255,235,120,0.10),transparent_65%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(900px_450px_at_88%_12%,rgba(255,235,120,0.07),transparent_70%)]" />
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* top actions */}
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/browse"
            className="inline-flex items-center gap-2 rounded-full border border-znema-border/50 bg-black/40 px-4 py-2 hover:bg-znema-yellow/10 transition"
          >
            ← กลับ
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAddToMyList}
              className="inline-flex items-center gap-2 rounded-full bg-znema-yellow px-5 py-2.5 text-black font-semibold hover:brightness-110 active:scale-[0.99] transition"
            >
              + เพิ่มใน My List
            </button>
          </div>
        </div>

        {/* toast */}
        {toast ? (
          <div className="mt-3 inline-flex rounded-full border border-znema-border/60 bg-black/55 px-4 py-2 text-sm">
            {toast}
          </div>
        ) : null}

        {/* PLAYER */}
        <div className="mt-4">
          <ZnemaPlayer
            src={title.videoUrl || ""}
            title={title.name}
            badges={badges}
            initialTimeSec={initialTimeSec}
            onProgress={({ positionSec, durationSec }) =>
              upsertProgressApi({
                titleId: title.id,
                positionSec,
                durationSec,
              }).catch(() => {})
            }
          />
        </div>

      
        {/* RELATED */}
        <section className="mt-10">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-bold">แนะนำต่อ</h2>
            <Link href="/browse" className="text-sm text-znema-yellow hover:underline">
              ไปหมวดหมู่
            </Link>
          </div>

          {related.length === 0 ? (
            <div className="mt-4 rounded-3xl border border-znema-border/40 bg-black/30 p-6 text-znema-yellow-soft/70">
              ยังไม่มีรายการแนะนำในหมวดนี้
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {related.map((it) => {
                const img = it.posterUrl || it.backdropUrl;
                return (
                  <Link
                    key={it.id}
                    href={`/watch/${encodeURIComponent(it.id)}`}
                    className="group rounded-3xl overflow-hidden border border-znema-border/40 bg-black/40 hover:border-znema-yellow/40 transition"
                  >
                    <div className="relative aspect-[2/3] bg-black">
                      {img ? (
                        <img
                          src={img}
                          alt={it.name}
                          className="absolute inset-0 h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      ) : (
                        <div className="absolute inset-0 grid place-items-center text-znema-yellow-soft/30 text-sm">
                          ไม่มีรูป
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent opacity-90" />
                      <div className="absolute bottom-0 left-0 right-0 p-3">
                        <div className="text-sm font-semibold leading-snug line-clamp-2">{it.name}</div>
                        {it.year ? <div className="mt-1 text-xs text-znema-yellow-soft/60">{it.year}</div> : null}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
