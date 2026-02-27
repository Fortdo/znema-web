"use client";
import React, { useState, useEffect } from "react"; // ✨ เพิ่ม useEffect ตรงนี้
import Link from "next/link";
import { cx } from "./cx";
import { Badge } from "./Badge";

// ✨ 1. นำเข้า API สำหรับจัดการ My List (สมมติว่าคุณมี addToMyListApi อยู่ในไฟล์นี้)
import { removeFromMyListApi } from "@/services/myListApi";
// ถ้าคุณสร้างฟังก์ชันเพิ่มรายการไว้ชื่ออื่น อย่าลืมแก้ชื่อนำเข้าตรงนี้นะครับ
import { addToMyListApi } from "@/services/myListApi"; 

export function PosterCard({
  id, // ✨ 2. เพิ่ม prop รับ id ของภาพยนตร์
  href,
  title,
  imageUrl,
  year,
  zone,
  rating,
  footerRight,
  className,
  initialFavorite = false, // ✨ 3. รับค่าเริ่มต้นว่าเรื่องนี้ถูกใจไว้หรือยัง
}: {
  id: string; // บังคับว่าต้องส่ง id มาเพื่อใช้ยิง API
  href: string;
  title: string;
  imageUrl?: string | null;
  year?: number | string | null;
  zone?: string | null;
  rating?: string | number | null;
  footerRight?: React.ReactNode;
  className?: string;
  initialFavorite?: boolean;
}) {
  // ตั้งค่า state เริ่มต้นจาก props ที่ส่งมา
  const [isFavorite, setIsFavorite] = useState(initialFavorite);
  const [isLoading, setIsLoading] = useState(false); // ป้องกันผู้ใช้กดรัวๆ

  // ✨ เพิ่มโค้ดบล็อกนี้ลงไปครับ! 
  // มันจะคอยเฝ้าดูว่าถ้า initialFavorite เปลี่ยนแปลง ให้เปลี่ยนสีหัวใจตาม
  useEffect(() => {
    setIsFavorite(initialFavorite);
  }, [initialFavorite]);
  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.preventDefault(); // ป้องกันการเปลี่ยนหน้า
    
    // ถ้ากำลังโหลดอยู่ (API ยังทำงานไม่เสร็จ) ให้ไม่ทำอะไร
    if (isLoading) return;

    setIsLoading(true);
    
    try {
      if (isFavorite) {
        // ถ้าเป็นหัวใจแดงอยู่แล้ว แปลว่าต้องการ "ลบ" ออกจาก My List
        await removeFromMyListApi(id);
        setIsFavorite(false);
      } else {
        // ถ้าเป็นหัวใจขาว แปลว่าต้องการ "เพิ่ม" เข้า My List
        await addToMyListApi(id);
        setIsFavorite(true);
      }
    } catch (error) {
      console.error("Failed to update favorite status", error);
      alert("เกิดข้อผิดพลาด ไม่สามารถอัปเดตรายการโปรดได้");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Link
      href={href}
      className={cx(
        "group block rounded-3xl overflow-hidden border border-znema-border/40 bg-black/40 hover:border-znema-yellow/40 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-znema-yellow/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black relative",
        className,
      )}
    >
      <div className="relative aspect-[2/3] bg-black">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            className="absolute inset-0 h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-znema-yellow-soft/35 text-base font-semibold">
            ไม่มีรูป
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent opacity-95" />

        <div className="absolute top-4 left-4 flex flex-wrap gap-2 z-10">
          {zone ? <Badge>{zone}</Badge> : null}
        </div>

        {/* ปุ่ม Favorite มุมขวาบน */}
        <button
          onClick={handleFavoriteClick}
          disabled={isLoading}
          className={cx(
            "absolute top-4 right-4 z-20 p-2 rounded-full bg-black/50 text-xl transition-all",
            isLoading ? "opacity-50 cursor-not-allowed" : "hover:bg-black/70 hover:scale-110"
          )}
          aria-label="Toggle Favorite"
        >
          {isFavorite ? "❤️" : "🤍"}
        </button>

        <div className="absolute bottom-0 left-0 right-0 p-4 z-10 flex flex-col gap-1.5">
          <div className="text-base font-bold leading-snug line-clamp-2 text-white drop-shadow-md">
            {title}
          </div>
          
          <div className="flex items-center justify-between mt-1">
            <div className="flex items-center gap-3 text-xs font-medium">
              {year && (
                <span className="text-gray-300 bg-white/20 px-2 py-0.5 rounded-md backdrop-blur-sm">
                  {year}
                </span>
              )}
              {rating && (
                <span className="flex items-center gap-1 text-[#FFD700] drop-shadow-sm">
                  ⭐ {rating}
                </span>
              )}
            </div>

            {footerRight && (
              <div className="text-sm">
                {footerRight}
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}