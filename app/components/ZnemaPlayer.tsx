"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Hls from "hls.js";

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n));
}

function formatTime(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const s = Math.floor(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  return `${m}:${String(r).padStart(2, "0")}`;
}

function Icon({ name, className }: { name: string; className?: string }) {
  const common = "fill-none stroke-current stroke-[2]";
  switch (name) {
    case "play":
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <path className={common} d="M8 5v14l11-7z" />
        </svg>
      );
    case "pause":
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <path className={common} d="M7 5v14M17 5v14" />
        </svg>
      );
    case "rewind":
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <path className={common} d="M11 19l-9-7 9-7v14z" />
          <path className={common} d="M22 19l-9-7 9-7v14z" />
        </svg>
      );
    case "forward":
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <path className={common} d="M13 19l9-7-9-7v14z" />
          <path className={common} d="M2 19l9-7-9-7v14z" />
        </svg>
      );
    case "volume":
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <path className={common} d="M11 5L6 9H2v6h4l5 4V5z" />
          <path className={common} d="M15 9a4 4 0 0 1 0 6" />
          <path className={common} d="M17.5 6.5a7 7 0 0 1 0 11" />
        </svg>
      );
    case "mute":
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <path className={common} d="M11 5L6 9H2v6h4l5 4V5z" />
          <path className={common} d="M16 9l6 6" />
          <path className={common} d="M22 9l-6 6" />
        </svg>
      );
    case "fullscreen":
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <path className={common} d="M8 3H3v5" />
          <path className={common} d="M16 3h5v5" />
          <path className={common} d="M3 16v5h5" />
          <path className={common} d="M21 16v5h-5" />
        </svg>
      );
    default:
      return null;
  }
}

function ControlButton(
  props: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string; children: React.ReactNode },
) {
  const { label, children, className, ...rest } = props;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={
        "inline-flex h-10 w-10 items-center justify-center rounded-full border border-znema-border/50 bg-black/40 text-znema-yellow-soft/90 hover:bg-znema-yellow/15 hover:border-znema-border/70 active:scale-[0.98] transition " +
        (className || "")
      }
      {...rest}
    >
      {children}
    </button>
  );
}

export type ZnemaPlayerProps = {
  src: string;                 // mp4 หรือ m3u8
  title?: string;              // ชื่อเรื่อง
  badges?: string[];           // ป้ายเล็กๆ (เช่น year/zone)
  initialTimeSec?: number;     // เริ่มเล่นต่อจากเวลาเดิม
  onProgress?: (p: { positionSec: number; durationSec?: number }) => void; // บันทึก progress
};

export default function ZnemaPlayer({
  src,
  title,
  badges = [],
  initialTimeSec,
  onProgress,
}: ZnemaPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playerRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isBuffering, setIsBuffering] = useState(false);

  const [showControls, setShowControls] = useState(true);
  const hideTimerRef = useRef<number | null>(null);

  const [isScrubbing, setIsScrubbing] = useState(false);
  const wasPlayingRef = useRef(false);

  const [toast, setToast] = useState<string | null>(null);
  const appliedInitialRef = useRef(false);

  const progressPercent = useMemo(() => {
    if (!duration) return 0;
    return clamp01(currentTime / duration) * 100;
  }, [currentTime, duration]);

  function pushToast(msg: string) {
    setToast(msg);
    window.clearTimeout((pushToast as any)._t);
    (pushToast as any)._t = window.setTimeout(() => setToast(null), 2000);
  }

  function revealControls() {
    setShowControls(true);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    if (isPlaying && !isScrubbing) {
      hideTimerRef.current = window.setTimeout(() => setShowControls(false), 2400);
    }
  }

  function togglePlay() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  }

  function seekBy(delta: number) {
    const v = videoRef.current;
    if (!v || !duration) return;
    const next = Math.max(0, Math.min(duration, v.currentTime + delta));
    v.currentTime = next;
    setCurrentTime(next);
    revealControls();
  }

  function toggleMute() {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setIsMuted(v.muted);
    revealControls();
  }

  function cycleSpeed() {
    const v = videoRef.current;
    if (!v) return;
    const speeds = [1, 1.25, 1.5, 2];
    const idx = speeds.indexOf(v.playbackRate);
    const next = speeds[(idx + 1 + speeds.length) % speeds.length];
    v.playbackRate = next;
    setPlaybackRate(next);
    pushToast(`ความเร็ว ${next}x`);
    revealControls();
  }

  function toggleFullscreen() {
    const el = playerRef.current;
    if (!el) return;
    const doc = document as any;
    if (!doc.fullscreenElement) el.requestFullscreen?.().catch(() => {});
    else doc.exitFullscreen?.().catch(() => {});
  }

  // bind media source (HLS/mp4)
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    appliedInitialRef.current = false;

    // HLS (.m3u8)
    if (src.endsWith(".m3u8")) {
      if (Hls.isSupported()) {
        const hls = new Hls({ maxBufferLength: 30, maxMaxBufferLength: 60 });
        hls.loadSource(src);
        hls.attachMedia(video);
        return () => {
          try { hls.destroy(); } catch {}
        };
      }

      // Safari native HLS
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = src;
        return;
      }
    }

    // mp4 (หรืออื่นๆ)
    video.src = src;

    return () => {
      try { video.pause(); } catch {}
    };
  }, [src]);

  // attach video listeners
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const onLoaded = () => {
      const dur = Number.isFinite(v.duration) ? v.duration : 0;
      setDuration(dur);

      // apply initialTime once (หลังรู้ duration แล้ว)
      if (!appliedInitialRef.current && Number.isFinite(initialTimeSec || 0) && (initialTimeSec || 0) > 0) {
        const t = Math.max(0, Math.min(dur || Infinity, (initialTimeSec as number)));
        v.currentTime = t;
        setCurrentTime(t);
        appliedInitialRef.current = true;
      }
    };

    const onTime = () => setCurrentTime(v.currentTime || 0);
    const onPlay = () => { setIsPlaying(true); revealControls(); };
    const onPause = () => { setIsPlaying(false); setShowControls(true); };
    const onWaiting = () => setIsBuffering(true);
    const onPlaying = () => setIsBuffering(false);
    const onEnded = () => { setIsPlaying(false); setShowControls(true); };

    v.addEventListener("loadedmetadata", onLoaded);
    v.addEventListener("timeupdate", onTime);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    v.addEventListener("waiting", onWaiting);
    v.addEventListener("playing", onPlaying);
    v.addEventListener("ended", onEnded);

    return () => {
      v.removeEventListener("loadedmetadata", onLoaded);
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("waiting", onWaiting);
      v.removeEventListener("playing", onPlaying);
      v.removeEventListener("ended", onEnded);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTimeSec, isPlaying]);

  // hide controls on idle
  useEffect(() => {
    const el = playerRef.current;
    if (!el) return;

    const onMove = () => revealControls();
    el.addEventListener("mousemove", onMove);
    el.addEventListener("touchstart", onMove, { passive: true });

    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("touchstart", onMove);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, isScrubbing]);

  // keyboard shortcuts
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || (e.target as HTMLElement | null)?.isContentEditable) return;

      if (e.code === "Space") { e.preventDefault(); togglePlay(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); seekBy(-5); }
      if (e.key === "ArrowRight") { e.preventDefault(); seekBy(5); }
      if (e.key.toLowerCase() === "m") { e.preventDefault(); toggleMute(); }
      if (e.key.toLowerCase() === "f") { e.preventDefault(); toggleFullscreen(); }
      if (e.key.toLowerCase() === "s") { e.preventDefault(); cycleSpeed(); }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duration]);

  // save progress periodically
  useEffect(() => {
    if (!onProgress) return;

    const interval = window.setInterval(() => {
      const v = videoRef.current;
      if (!v) return;
      const pos = v.currentTime || 0;
      const dur = Number.isFinite(v.duration) ? v.duration : undefined;
      if (!pos || pos < 1) return;
      onProgress({ positionSec: pos, durationSec: dur });
    }, 8000);

    return () => window.clearInterval(interval);
  }, [onProgress]);

  function seekFromClientX(clientX: number, barEl: HTMLDivElement) {
    const rect = barEl.getBoundingClientRect();
    const ratio = clamp01((clientX - rect.left) / Math.max(1, rect.width));
    const v = videoRef.current;
    if (!v || !duration) return;
    const next = ratio * duration;
    v.currentTime = next;
    setCurrentTime(next);
  }

  function onBarPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!duration) return;

    const bar = e.currentTarget;
    bar.setPointerCapture(e.pointerId);

    const v = videoRef.current;
    wasPlayingRef.current = !!v && !v.paused;
    v?.pause();

    setIsScrubbing(true);
    revealControls();
    seekFromClientX(e.clientX, bar);
  }

  function onBarPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!isScrubbing) return;
    seekFromClientX(e.clientX, e.currentTarget);
  }

  function onBarPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!isScrubbing) return;

    setIsScrubbing(false);
    revealControls();

    const v = videoRef.current;
    if (wasPlayingRef.current) v?.play().catch(() => {});

    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch {}
  }

  return (
    <div
      ref={playerRef}
      className="relative overflow-hidden rounded-3xl border border-znema-border/60 bg-black shadow-[0_0_45px_rgba(0,0,0,0.45)]"
      onMouseLeave={() => {
        if (isPlaying && !isScrubbing) setShowControls(false);
      }}
    >
      <video
        ref={videoRef}
        className="w-full aspect-video bg-black"
        controls={false}
        playsInline
        onClick={togglePlay}
        onDoubleClick={toggleFullscreen}
      />

      {/* gradient overlays */}
      <div
        className={
          "pointer-events-none absolute inset-0 transition-opacity duration-300 " +
          (showControls || !isPlaying ? "opacity-100" : "opacity-0")
        }
      >
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/85 to-transparent" />
      </div>

      {/* center play */}
      <div
        className={
          "absolute inset-0 grid place-items-center transition-opacity duration-300 " +
          (isPlaying && !showControls ? "opacity-0" : "opacity-100")
        }
      >
        <button
          type="button"
          onClick={togglePlay}
          className="group inline-flex items-center justify-center h-20 w-20 rounded-full border border-znema-border/70 bg-black/45 backdrop-blur hover:bg-znema-yellow hover:text-black transition"
          aria-label={isPlaying ? "หยุด" : "เล่น"}
        >
          <Icon name={isPlaying ? "pause" : "play"} className="h-8 w-8" />
        </button>
      </div>

      {/* top bar */}
      <div
        className={
          "absolute inset-x-0 top-0 p-4 flex items-start justify-between gap-3 transition-opacity duration-300 " +
          (showControls || !isPlaying ? "opacity-100" : "opacity-0")
        }
      >
        <div className="min-w-0">
          {title ? <div className="text-sm sm:text-base font-semibold truncate">{title}</div> : null}
          <div className="mt-1 text-xs text-znema-yellow-soft/60 flex flex-wrap gap-2">
            {badges.map((b) => (
              <span key={b} className="rounded-full border border-znema-border/40 bg-black/35 px-2.5 py-1">
                {b}
              </span>
            ))}
          </div>
        </div>

        {toast ? (
          <div className="shrink-0 rounded-full border border-znema-border/60 bg-black/55 px-4 py-2 text-xs sm:text-sm text-znema-yellow-soft/90">
            {toast}
          </div>
        ) : null}
      </div>

      {/* bottom controls */}
      <div
        className={
          "absolute inset-x-0 bottom-0 p-4 transition-opacity duration-300 " +
          (showControls || !isPlaying ? "opacity-100" : "opacity-0")
        }
      >
        {/* seek bar */}
        <div
          className="group relative mb-3"
          onPointerDown={onBarPointerDown}
          onPointerMove={onBarPointerMove}
          onPointerUp={onBarPointerUp}
        >
          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full bg-znema-yellow/90" style={{ width: `${progressPercent}%` }} />
          </div>
          <div
            className="absolute top-1/2 -translate-y-1/2 h-4 w-4 rounded-full bg-znema-yellow shadow-[0_0_16px_rgba(255,229,90,0.35)] opacity-0 group-hover:opacity-100 transition"
            style={{ left: `calc(${progressPercent}% - 8px)` }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ControlButton label={isPlaying ? "หยุด" : "เล่น"} onClick={togglePlay}>
            <Icon name={isPlaying ? "pause" : "play"} className="h-5 w-5" />
          </ControlButton>

          <ControlButton label="ย้อน 10 วินาที" onClick={() => seekBy(-10)}>
            <Icon name="rewind" className="h-5 w-5" />
          </ControlButton>

          <ControlButton label="ข้าม 10 วินาที" onClick={() => seekBy(10)}>
            <Icon name="forward" className="h-5 w-5" />
          </ControlButton>

          <div className="px-2 text-xs sm:text-sm text-znema-yellow-soft/75 tabular-nums">
            {formatTime(currentTime)} <span className="text-znema-yellow-soft/40">/</span> {formatTime(duration)}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <ControlButton label={isMuted ? "เปิดเสียง" : "ปิดเสียง"} onClick={toggleMute}>
              <Icon name={isMuted ? "mute" : "volume"} className="h-5 w-5" />
            </ControlButton>

            <button
              type="button"
              onClick={cycleSpeed}
              className="inline-flex h-10 items-center justify-center rounded-full border border-znema-border/50 bg-black/40 px-4 text-sm font-semibold text-znema-yellow-soft/90 hover:bg-znema-yellow/15 hover:border-znema-border/70 active:scale-[0.98] transition"
              aria-label="เปลี่ยนความเร็ว"
              title="S: เปลี่ยนความเร็ว"
            >
              {playbackRate}x
            </button>

            <ControlButton label="เต็มจอ" onClick={toggleFullscreen}>
              <Icon name="fullscreen" className="h-5 w-5" />
            </ControlButton>
          </div>
        </div>

        <div className="mt-3 text-[11px] text-znema-yellow-soft/55">
          คีย์ลัด: Space เล่น/หยุด • ←/→ เลื่อน 5 วิ • M ปิดเสียง • S เปลี่ยนสปีด • F เต็มจอ
        </div>
      </div>

      {isBuffering ? (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="h-12 w-12 rounded-full border-2 border-znema-yellow/25 border-t-znema-yellow animate-spin" />
        </div>
      ) : null}
    </div>
  );
}
