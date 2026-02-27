// services/myListApi.ts
import { apiFetch } from "./api";
import type { Title } from "./titlesApi";

export async function getMyListApi() {
  // backend คืน "array" ของ Title มาเลย
  const items = await apiFetch<Title[]>(`/my-list`, { method: "GET", auth: true });
  return { items };
}

export function addToMyListApi(titleId: string) {
  // ✅ backend ต้องเป็น POST /my-list/:titleId
  return apiFetch<void>(`/my-list/${encodeURIComponent(titleId)}`, {
    method: "POST",
    auth: true,
  });
}

export function removeFromMyListApi(titleId: string) {
  return apiFetch<void>(`/my-list/${encodeURIComponent(titleId)}`, {
    method: "DELETE",
    auth: true,
  });
}
