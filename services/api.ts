// znema-web/src/services/api.ts
type ApiFetchOptions = RequestInit & { auth?: boolean };

const TOKEN_KEY = "znema_access_token";

function isBrowser() {
  return typeof window !== "undefined";
}

function getToken(): string | null {
  if (!isBrowser()) return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

function normalizeBaseUrl(raw: string) {
  return raw.replace(/\/+$/, ""); // ตัด / ท้าย
}

function buildUrl(path: string) {
  const base = normalizeBaseUrl(process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001");
  const p = path.startsWith("/") ? path : `/${path}`;

  // ถ้า base ลงท้ายด้วย /api แล้ว ไม่ต้องเติมซ้ำ
  if (base.endsWith("/api")) return `${base}${p}`;

  // ถ้า base ยังไม่มี /api ให้เติม
  return `${base}/api${p}`;
}

async function parseJsonSafe(res: Response) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

function pickMessage(payload: any): string | null {
  const msg = payload?.message;
  if (!msg) return null;
  if (Array.isArray(msg)) return msg.join(", ");
  return String(msg);
}

export async function apiFetch<T>(path: string, opts: ApiFetchOptions = {}): Promise<T> {
  const url = buildUrl(path);

  const headers = new Headers(opts.headers);

  // ถ้ามี body เป็น string และยังไม่ตั้ง content-type ให้ตั้งให้
  if (opts.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (opts.auth) {
    const token = getToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(url, { ...opts, headers });

  const data = await parseJsonSafe(res);

  if (!res.ok) {
    throw new Error(pickMessage(data) || `Request failed (${res.status})`);
  }

  return data as T;
}
