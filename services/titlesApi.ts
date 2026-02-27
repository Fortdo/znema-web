// services/titlesApi.ts
import { apiFetch } from "./api";

export type Title = {
  id: string;
  name: string;
  description?: string;
  year?: number;
  zone?: string;
  posterUrl?: string;
  backdropUrl?: string;
  videoUrl?: string; // mp4 หรือ m3u8 ก็ได้
};

export type ListTitlesQuery = {
  q?: string;
  zone?: string;
  limit?: number;
  page?: number;
  excludeId?: string;
};

function qs(query: Record<string, any>) {
  const sp = new URLSearchParams();
  Object.entries(query).forEach(([k, v]) => {
    if (v === undefined || v === null || v === "") return;
    sp.set(k, String(v));
  });
  const s = sp.toString();
  return s ? `?${s}` : "";
}

export function listTitlesApi(query: ListTitlesQuery = {}) {
  return apiFetch<{ items: Title[]; total?: number }>(`/titles${qs(query)}`, {
    method: "GET",
    auth: false, // browse/detail มักเป็น public; ถ้าคุณบังคับ auth ให้เปลี่ยนเป็น true
  });
}

export function getTitleApi(id: string) {
  return apiFetch<Title>(`/titles/${encodeURIComponent(id)}`, {
    method: "GET",
    auth: false,
  });
}
