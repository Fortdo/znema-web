"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { PageShell } from "@/app/components/ui/PageShell";
import { Card, CardBody, CardHeader } from "@/app/components/ui/Card";
import { Button } from "@/app/components/ui/Button";
import { Input, Label } from "@/app/components/ui/Input";
import { Badge } from "@/app/components/ui/Badge";
import { Skeleton } from "@/app/components/ui/Skeleton";

import { useRouter } from "next/navigation";
import { useAuth } from "@/app/AuthContext";
import { meApi, updateProfileApi } from "@/services/authApi";

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <div className="inline-flex rounded-full border border-znema-border/60 bg-black/55 px-4 py-2 text-sm text-znema-yellow-soft/90">
      {children}
    </div>
  );
}

export default function AccountPage() {
  const auth = useAuth() as any; // กันโครง AuthContext ต่างกันในโปรเจกต์
  const userFromCtx = auth?.user;

  const [loading, setLoading] = useState(!userFromCtx);
  const [user, setUser] = useState(userFromCtx ?? null);

  const [name, setName] = useState(userFromCtx?.name || "");
  const [saving, setSaving] = useState(false);

  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const router = useRouter();

  const initials = useMemo(() => {
    const t = (user?.name || user?.email || "U").trim();
    return t.slice(0, 1).toUpperCase();
  }, [user?.name, user?.email]);

  function toast(text: string) {
    setMsg(text);
    window.clearTimeout((toast as any)._t);
    (toast as any)._t = window.setTimeout(() => setMsg(null), 2200);
  }

  // โหลด user จาก /auth/me ถ้า ctx ยังไม่มี (หรือเพื่อความชัวร์)
  useEffect(() => {
    let alive = true;

    async function load() {
      if (userFromCtx) {
        setUser(userFromCtx);
        setName(userFromCtx.name || "");
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const res = await meApi();
        if (!alive) return;
        setUser(res.user);
        setName(res.user.name || "");
      } catch {
        // ไม่ได้ล็อกอิน หรือ token invalid
        if (!alive) return;
        setUser(null);
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    }

    load();
    return () => {
      alive = false;
    };
  }, [userFromCtx]);

  async function save() {
    setErr(null);
    setMsg(null);

    const nextName = name.trim();
    if (!nextName) {
      setErr("กรุณากรอกชื่อที่แสดง");
      return;
    }

    setSaving(true);
    try {
      const res = await updateProfileApi({ name: nextName });

      // ✅ อัปเดต state ให้เห็นทันที
      setUser(res.user);
      setName(res.user.name);

      // ✅ ถ้า AuthContext ของคุณมีฟังก์ชัน login/update ให้เรียกเพื่ออัปเดต token+user
      // (เพราะชื่ออยู่ใน JWT payload ในหลายระบบ)
      if (typeof auth?.login === "function") {
        auth.login(res.user, res.accessToken);
      } else if (typeof auth?.setUser === "function") {
        auth.setUser(res.user);
      }

      toast("บันทึกโปรไฟล์แล้ว");
    } catch (e: any) {
      // ถ้า backend ยังไม่รองรับ PATCH /auth/me
      setErr(e?.message || "บันทึกไม่สำเร็จ (ตรวจสอบว่า backend รองรับ PATCH /auth/me แล้วหรือยัง)");
    } finally {
      setSaving(false);
    }
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast("คัดลอกแล้ว");
    } catch {
      toast("คัดลอกไม่สำเร็จ");
    }
  }

  function logout() {
    // รองรับหลายชื่อเมธอดใน AuthContext
    if (typeof auth?.logout === "function") auth.logout();
    else if (typeof auth?.signOut === "function") auth.signOut();
    else {
      // fallback: ลบ token storage ถ้าคุณใช้ชื่อ key เดิม (แก้ให้ตรงโปรเจกต์ได้)
      try {
        window.localStorage.removeItem("znema_access_token");
        window.localStorage.removeItem("znema_auth_user");
      } catch {}
      router.replace("/");
      return;
    }
  }

  // ยังไม่ล็อกอิน
  if (!loading && !user) {
    return (
      <PageShell max="max-w-5xl">
        <Card className="bg-black/30">
          <CardHeader title="Account" subtitle="ต้องเข้าสู่ระบบเพื่อจัดการบัญชี" />
          <CardBody className="pt-0">
            <div className="rounded-3xl border border-znema-border/45 bg-black/35 p-6">
              <div className="text-lg font-extrabold">ยังไม่ได้เข้าสู่ระบบ</div>
              <div className="mt-2 text-sm text-znema-yellow-soft/70">
                ไปหน้า Login เพื่อจัดการโปรไฟล์ แพ็กเกจ และประวัติการรับชม
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/login">
                  <Button variant="primary">ไปหน้า Login</Button>
                </Link>
                <Link href="/browse">
                  <Button variant="outline">ไป Browse</Button>
                </Link>
              </div>
            </div>
          </CardBody>
        </Card>
      </PageShell>
    );
  }

  return (
    <PageShell max="max-w-5xl">
      <Card className="bg-black/30">
        <CardHeader
          title="ZNEMA Account"
          subtitle="จัดการบัญชีและแพ็กเกจ (คุมธีมเดิม 100%)"
          right={user?.email ? <Badge>{user.email}</Badge> : null}
        />

        <CardBody className="pt-0">
          {msg ? (
            <div className="mb-4">
              <Pill>{msg}</Pill>
            </div>
          ) : null}

          {err ? (
            <div className="mb-4 rounded-3xl border border-znema-border/50 bg-red-500/10 p-4 text-sm text-znema-yellow-soft/90">
              {err}
            </div>
          ) : null}

          {loading ? (
            <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
              <Skeleton className="h-48 rounded-3xl" />
              <Skeleton className="h-48 rounded-3xl" />
              <Skeleton className="h-40 rounded-3xl lg:col-span-2" />
            </div>
          ) : (
            <div className="grid gap-4">
              {/* Profile + Edit */}
              <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
                {/* Avatar block */}
                <div className="rounded-3xl border border-znema-border/45 bg-black/35 p-6">
                  <div className="h-20 w-20 rounded-3xl border border-znema-border/60 bg-black/50 grid place-items-center text-3xl font-extrabold">
                    {initials}
                  </div>

                  <div className="mt-4 text-sm text-znema-yellow-soft/70">
                    โปรไฟล์นี้ใช้ UI Kit เดียวกับทุกหน้า เพื่อให้ UX เนียนและสวยเท่ากันทั้งเว็บ
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <Button variant="outline" onClick={() => copy(user.id)}>
                      คัดลอก User ID
                    </Button>
                    <Button variant="outline" onClick={logout}>
                      ออกจากระบบ
                    </Button>
                  </div>
                </div>

                {/* Form */}
                <div className="rounded-3xl border border-znema-border/45 bg-black/35 p-6">
                  <div className="grid gap-3">
                    <div>
                      <Label htmlFor="name">ชื่อที่แสดง</Label>
                      <Input
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="เช่น Ford"
                      />
                    </div>

                    <div className="pt-2 flex flex-wrap gap-3">
                      <Button variant="primary" onClick={save} disabled={saving}>
                        {saving ? "กำลังบันทึก..." : "บันทึก"}
                      </Button>

                      <Button variant="outline" onClick={() => setName(user?.name || "")} disabled={saving}>
                        ย้อนกลับ
                      </Button>
                    </div>

                    <div className="mt-2 text-xs text-znema-yellow-soft/55">
                      หมายเหตุ: ปุ่มบันทึกต้องใช้ backend รองรับ <span className="text-znema-yellow-soft/80">PATCH /auth/me</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Plan / Billing */}
              <div className="rounded-3xl border border-znema-border/45 bg-black/35 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="text-lg font-extrabold">แพ็กเกจ</div>
                    <div className="mt-2 text-sm text-znema-yellow-soft/70">
                      จัดการแพ็กเกจและการชำระเงินได้ที่หน้า Billing
                    </div>
                  </div>
                  <Link href="/billing">
                    <Button variant="primary">ไปหน้า Billing</Button>
                  </Link>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-3xl border border-znema-border/40 bg-black/30 p-4">
                    <div className="text-sm font-bold">Free</div>
                    <div className="mt-1 text-xs text-znema-yellow-soft/60">ดูได้พื้นฐาน</div>
                  </div>
                  <div className="rounded-3xl border border-znema-border/60 bg-znema-yellow/10 p-4">
                    <div className="text-sm font-bold">Plus</div>
                    <div className="mt-1 text-xs text-znema-yellow-soft/70">แนะนำ</div>
                  </div>
                  <div className="rounded-3xl border border-znema-border/40 bg-black/30 p-4">
                    <div className="text-sm font-bold">Premium</div>
                    <div className="mt-1 text-xs text-znema-yellow-soft/60">คุณภาพสูงสุด</div>
                  </div>
                </div>
              </div>

              {/* Support / Links */}
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-3xl border border-znema-border/45 bg-black/35 p-6">
                  <div className="text-lg font-extrabold">ลิงก์สำคัญ</div>
                  <div className="mt-3 flex flex-wrap gap-3">
                    <Link href="/browse">
                      <Button variant="outline">Browse</Button>
                    </Link>
                    <Link href="/my-list">
                      <Button variant="outline">My List</Button>
                    </Link>
                    <Link href="/billing">
                      <Button variant="outline">Billing</Button>
                    </Link>
                  </div>
                </div>

                <div className="rounded-3xl border border-znema-border/45 bg-black/35 p-6">
                  <div className="text-lg font-extrabold">Security</div>
                  <div className="mt-2 text-sm text-znema-yellow-soft/70">
                    ฟีเจอร์เปลี่ยนรหัสผ่าน/ลบบัญชี ต้องมี endpoint ฝั่ง backend เพิ่ม (ถ้าต้องการ ผมจัดให้ได้)
                  </div>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Button variant="outline" onClick={logout}>ออกจากระบบ</Button>
                    <Button variant="danger" disabled title="ต้องทำ backend เพิ่ม">
                      ลบบัญชี (ยังไม่พร้อม)
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardBody>
      </Card>
    </PageShell>
  );
}
