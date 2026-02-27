// services/progressApi.ts
import { apiFetch } from "./api";

export type WatchProgress = {
  titleId: string;
  positionSec: number;
  durationSec?: number;
  updatedAt?: string;
};

export function getProgressApi(titleId: string) {
  return apiFetch<WatchProgress | null>(`/progress/${encodeURIComponent(titleId)}`, {
    method: "GET",
    auth: true,
  });
}

export function upsertProgressApi(body: {
  titleId: string;
  positionSec: number;
  durationSec?: number;
}) {
  return apiFetch<void>(`/progress`, {
    method: "PUT",
    auth: true,
    body: JSON.stringify(body),
  });
}
