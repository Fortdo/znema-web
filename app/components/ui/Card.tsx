import React from "react";
import { cx } from "./cx";

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cx(
        "relative overflow-hidden rounded-3xl border border-znema-border/55 bg-black/40 shadow-[0_0_45px_rgba(0,0,0,0.45)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function CardBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cx("p-6 sm:p-7", className)}>{children}</div>;
}

export function CardHeader({
  title,
  subtitle,
  right,
  className,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("flex items-start justify-between gap-4 p-6 sm:p-7", className)}>
      <div className="min-w-0">
        <div className="text-xl sm:text-2xl font-extrabold tracking-tight truncate">{title}</div>
        {subtitle ? <div className="mt-2 text-base text-znema-yellow-soft/70">{subtitle}</div> : null}
      </div>
      {right ? <div className="shrink-0">{right}</div> : null}
    </div>
  );
}
