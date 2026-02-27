import React from "react";
import Link from "next/link";
import { cx } from "./cx";
import { Badge } from "./Badge";

export function PosterCard({
  href,
  title,
  imageUrl,
  year,
  zone,
  footerRight,
  className,
}: {
  href: string;
  title: string;
  imageUrl?: string | null;
  year?: number | string | null;
  zone?: string | null;
  footerRight?: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cx(
        "group rounded-3xl overflow-hidden border border-znema-border/40 bg-black/40 hover:border-znema-yellow/40 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-znema-yellow/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black",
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

        <div className="absolute top-4 left-4 flex flex-wrap gap-2">
          {zone ? <Badge>{zone}</Badge> : null}
          {year ? <Badge>{year}</Badge> : null}
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="text-base font-semibold leading-snug line-clamp-2">{title}</div>
          {footerRight ? <div className="mt-3">{footerRight}</div> : null}
        </div>
      </div>
    </Link>
  );
}
