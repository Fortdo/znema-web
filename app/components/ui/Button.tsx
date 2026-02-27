"use client";

import React from "react";
import { cx } from "./cx";

type Variant = "primary" | "outline" | "ghost" | "danger";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-znema-yellow/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black";

export function Button({
  variant = "outline",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-base font-semibold transition active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed " +
    focusRing;

  const styles: Record<Variant, string> = {
    primary: "bg-znema-yellow text-black hover:brightness-110",
    outline:
      "border border-znema-border/60 bg-black/40 text-znema-yellow-soft hover:bg-znema-yellow/10",
    ghost: "bg-transparent text-znema-yellow-soft hover:bg-white/5",
    danger:
      "border border-znema-border/40 bg-black/40 text-znema-yellow-soft hover:bg-red-500/15",
  };

  return <button className={cx(base, styles[variant], className)} {...props} />;
}

export function IconButton({
  label,
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx(
        "inline-flex h-11 w-11 items-center justify-center rounded-full border border-znema-border/50 bg-black/40 text-znema-yellow-soft/90 hover:bg-znema-yellow/15 hover:border-znema-border/70 active:scale-[0.98] transition " +
          focusRing,
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
