import React from "react";
import { cx } from "./cx";

export function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full border border-znema-border/40 bg-black/35 px-3 py-1.5 text-sm text-znema-yellow-soft/85",
        className,
      )}
    >
      {children}
    </span>
  );
}
