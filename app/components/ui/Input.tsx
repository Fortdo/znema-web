"use client";

import React from "react";
import { cx } from "./cx";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-znema-yellow/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black";

export function Label({
  children,
  className,
  htmlFor,
}: {
  children: React.ReactNode;
  className?: string;
  htmlFor?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className={cx("text-base font-semibold text-znema-yellow-soft/85", className)}
    >
      {children}
    </label>
  );
}

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cx(
        "w-full rounded-2xl border border-znema-border/45 bg-black/35 px-4 py-3.5 text-base text-znema-yellow-soft",
        "placeholder:text-znema-yellow-soft/35 focus:border-znema-border/80 focus:bg-black/45 transition",
        focusRing,
        className,
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cx(
        "w-full rounded-2xl border border-znema-border/45 bg-black/35 px-4 py-3.5 text-base text-znema-yellow-soft",
        "focus:border-znema-border/80 focus:bg-black/45 transition",
        focusRing,
        className,
      )}
      {...props}
    />
  );
}
