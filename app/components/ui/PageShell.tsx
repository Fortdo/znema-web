import React from "react";
import { cx } from "./cx";

export function PageShell({
  children,
  className,
  max = "max-w-6xl",
}: {
  children: React.ReactNode;
  className?: string;
  max?: "max-w-5xl" | "max-w-6xl" | "max-w-7xl";
}) {
  return (
    <main className={cx("min-h-screen bg-znema-bg text-znema-yellow-soft text-[16px] md:text-[17px]", className)}>
      {/* cinematic background (คุมโทนเดิม + เพิ่ม vignette เล็กน้อย) */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        {/* key lights */}
        <div className="absolute inset-0 bg-[radial-gradient(900px_450px_at_12%_12%,rgba(255,235,120,0.10),transparent_65%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(900px_450px_at_88%_12%,rgba(255,235,120,0.07),transparent_70%)]" />

        {/* projector spill */}
        <div className="absolute inset-0 bg-[radial-gradient(700px_520px_at_50%_0%,rgba(250,204,21,0.08),transparent_65%)]" />

        {/* vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0,rgba(0,0,0,0.58)_70%,rgba(0,0,0,0.88)_100%)]" />

        {/* subtle scanlines (very low opacity) */}
        <div className="absolute inset-0 opacity-[0.035] [background-image:repeating-linear-gradient(to_bottom,rgba(255,255,255,0.35)_0,rgba(255,255,255,0.0)_1px,rgba(0,0,0,0.0)_6px)]" />

        {/* bottom fade */}
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.0),rgba(0,0,0,0.28))]" />
      </div>

      <div className={cx("mx-auto px-4 sm:px-6 py-6 sm:py-8", max)}>{children}</div>
    </main>
  );
}
