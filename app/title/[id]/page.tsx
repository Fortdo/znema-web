"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react"; // ✨ 1. เพิ่ม Hooks

import { TITLES } from "@/app/mockTitles";
import { PageShell } from "@/app/components/ui/PageShell";
import { Card, CardBody } from "@/app/components/ui/Card";
import { Button } from "@/app/components/ui/Button";
import { Badge } from "@/app/components/ui/Badge";
import { PosterCard } from "@/app/components/ui/PosterCard";

// ✨ 2. นำเข้า API My List
import { getMyListApi, addToMyListApi, removeFromMyListApi } from "@/services/myListApi"; 

export default function TitleDetailPage() {
  const params = useParams();
  const idRaw = (params as any)?.id;
  const id = Array.isArray(idRaw) ? idRaw[0] : (idRaw as string);

  const title = TITLES.find((t) => t.id === id);

  // ✨ 3. สร้าง State สำหรับระบบ Favorite
  const [isFavorite, setIsFavorite] = useState(false);
  const [isFavLoading, setIsFavLoading] = useState(false);

  // ✨ 4. โหลดสถานะ Favorite ตอนเปิดหน้านี้
  useEffect(() => {
    if (!title) return;
    getMyListApi()
      .then((res) => {
        const found = res.items.some((item) => item.id === title.id);
        setIsFavorite(found);
      })
      .catch(() => console.error("Failed to check My List"));
  }, [title]);

  // ✨ 5. ฟังก์ชันสำหรับกดปุ่ม เพิ่ม/ลบ My List
  const handleToggleFavorite = async () => {
    if (!title || isFavLoading) return;
    setIsFavLoading(true);
    try {
      if (isFavorite) {
        await removeFromMyListApi(title.id);
        setIsFavorite(false);
      } else {
        await addToMyListApi(title.id);
        setIsFavorite(true);
      }
    } catch (error) {
      console.error("Failed to toggle My List", error);
      alert("เกิดข้อผิดพลาดในการอัปเดต My List");
    } finally {
      setIsFavLoading(false);
    }
  };

  if (!title) {
    return (
      <PageShell max="max-w-5xl">
        <Card className="bg-black/30">
          <CardBody className="text-center py-12">
            <div className="text-2xl sm:text-3xl font-extrabold">ไม่พบวิดีโอที่คุณต้องการ</div>
            <div className="mt-3 text-base text-znema-yellow-soft/75">
              ลองกลับไปเลือกห้องฉาย หรือค้นหาเรื่องอื่นใน Browse
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link href="/browse">
                <Button variant="primary">กลับไป Browse</Button>
              </Link>
              <Link href="/billing">
                <Button variant="outline">ดูแพ็กเกจสมาชิก</Button>
              </Link>
            </div>
          </CardBody>
        </Card>
      </PageShell>
    );
  }

  const zone = (title as any).zone as string | undefined;
  const zoneLabel = zone ? String(zone).toUpperCase() : "GENERAL";
  const posterUrl = (title as any).posterUrl || (title as any).thumbnailUrl;
  const backdropUrl = (title as any).backdropUrl || (title as any).thumbnailUrl || posterUrl;

  const related = TITLES.filter((t) => (t as any).zone === zone && t.id !== title.id).slice(0, 6);

  return (
    <PageShell max="max-w-6xl">
      {/* HERO */}
      <Card className="bg-black/30">
        <div className="relative">
          <div className="absolute inset-0">
            {backdropUrl ? (
              <img
                src={backdropUrl}
                alt={title.name}
                className="h-full w-full object-cover opacity-45"
              />
            ) : null}
            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/35" />
            <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black to-transparent" />
          </div>

          <CardBody className="relative">
            <div className="grid gap-6 md:grid-cols-[260px_1fr] md:items-end">
              {/* Poster */}
              <div className="w-full max-w-[320px]">
                <div className="aspect-[2/3] rounded-3xl overflow-hidden border border-znema-border/65 bg-black shadow-[0_0_35px_rgba(250,204,21,0.22)]">
                  {posterUrl ? (
                    <img src={posterUrl} alt={title.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full grid place-items-center text-znema-yellow-soft/35 font-semibold">ไม่มีรูป</div>
                  )}
                </div>
              </div>

              {/* Content */}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>ZNEMA</Badge>
                  <Badge>{title.category}</Badge>
                  <Badge>{zoneLabel}</Badge>
                  {(title as any).year ? <Badge>{(title as any).year}</Badge> : null}
                </div>

                <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight">
                  {title.name}
                </h1>

                <p className="mt-4 text-base sm:text-lg text-znema-yellow-soft/85 max-w-3xl">
                  {title.description}
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href={`/watch/${encodeURIComponent(title.id)}`}>
                    <Button variant="primary">เล่นวิดีโอ</Button>
                  </Link>

                  {/* ✨ 6. เปลี่ยนปุ่มให้ทำงานจริงและเปลี่ยนข้อความ/สีตามสถานะ */}
                  <Button
                    variant={isFavorite ? "primary" : "outline"}
                    className={isFavorite ? "bg-red-600/20 text-red-500 border-red-500 hover:bg-red-600/40" : ""}
                    onClick={handleToggleFavorite}
                    disabled={isFavLoading}
                  >
                    {isFavLoading ? "รอสักครู่..." : isFavorite ? "❤️ ลบออกจาก My List" : "+ เพิ่มใน My List"}
                  </Button>

                  <Link href="/browse">
                    <Button variant="ghost">กลับไป Browse</Button>
                  </Link>
                </div>

                {/* Optional details */}
                <details className="mt-6 rounded-3xl border border-znema-border/35 bg-black/35 p-5">
                  <summary className="cursor-pointer list-none font-semibold text-znema-yellow-soft/90">
                    รายละเอียดเพิ่มเติม (สำหรับงานเอกสาร/อาจารย์)
                    <span className="ml-2 text-znema-yellow-soft/60">คลิกเพื่อเปิด</span>
                  </summary>
                  <div className="mt-4 grid gap-3 text-znema-yellow-soft/80">
                    <div>
                      <div className="font-semibold text-znema-yellow-soft/90">แนวคิดหน้า Title</div>
                      <div className="mt-1">
                        ออกแบบให้ภาพนำทางก่อน ตัวหนังสือสั้น อ่านง่าย เหมือนหน้าโปสเตอร์ในโรงหนัง
                      </div>
                    </div>
                    <div>
                      <div className="font-semibold text-znema-yellow-soft/90">สิ่งที่จะเชื่อมกับ backend จริง</div>
                      <ul className="mt-2 list-disc pl-5 space-y-1">
                        <li>ระยะเวลา / ปีที่ผลิต / เรตติ้ง / ภาษาเสียง-ซับ</li>
                        <li>ปุ่ม Add to My List (POST) และสถานะที่กดแล้ว (GET)</li>
                        <li>ระบบสิทธิ์การรับชมตามแพ็กเกจ</li>
                      </ul>
                    </div>
                  </div>
                </details>
              </div>
            </div>
          </CardBody>
        </div>
      </Card>

      {/* RELATED */}
      {related.length > 0 ? (
        <div className="mt-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <div className="text-xl sm:text-2xl font-extrabold">เรื่องอื่นในหมวดเดียวกัน</div>
              <div className="mt-1 text-base text-znema-yellow-soft/70">เลือกจากโปสเตอร์ด้านล่าง</div>
            </div>
            <Link href={`/category/${encodeURIComponent(zone || "zmovie")}`} className="hidden sm:block">
              <Button variant="outline">ดูทั้งหมด</Button>
            </Link>
          </div>

          <div className="mt-4 grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
            {related.map((item) => (
              <PosterCard
                key={item.id}
                id={item.id} /* ✨ อย่าลืมส่ง id เข้า PosterCard ด้วย */
                href={`/title/${encodeURIComponent(item.id)}`}
                title={item.name}
                imageUrl={(item as any).posterUrl || (item as any).thumbnailUrl}
                year={(item as any).year}
                zone={(item as any).zone}
              />
            ))}
          </div>
        </div>
      ) : null}
    </PageShell>
  );
}