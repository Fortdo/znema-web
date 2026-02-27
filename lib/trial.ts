// lib/trial.ts
// โหมดทดลองใช้งาน (Trial) ฝั่ง Client
// - เก็บวันหมดอายุไว้ใน localStorage
// - ใช้เพื่อปลดล็อกการ "ดูวิดีโอ" ชั่วคราว โดยไม่ต้อง login

const TRIAL_UNTIL_KEY = "znema_trial_until";

function isBrowser() {
  return typeof window !== "undefined";
}

export function startTrial(minutes = 60) {
  if (!isBrowser()) return;
  const until = Date.now() + minutes * 60 * 1000;
  window.localStorage.setItem(TRIAL_UNTIL_KEY, String(until));
}

export function getTrialUntil(): number | null {
  if (!isBrowser()) return null;
  const raw = window.localStorage.getItem(TRIAL_UNTIL_KEY);
  if (!raw) return null;
  const t = Number(raw);
  return Number.isFinite(t) ? t : null;
}

export function isTrialActive(): boolean {
  const until = getTrialUntil();
  if (!until) return false;
  return Date.now() < until;
}

export function getTrialRemainingSeconds(): number {
  const until = getTrialUntil();
  if (!until) return 0;
  return Math.max(0, Math.floor((until - Date.now()) / 1000));
}

export function endTrial() {
  if (!isBrowser()) return;
  window.localStorage.removeItem(TRIAL_UNTIL_KEY);
}
