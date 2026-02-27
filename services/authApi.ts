import { apiFetch } from "./api";

export type AuthUser = { id: string; name: string; email: string };
export type AuthResponse = { user: AuthUser; accessToken: string };

export function registerApi(body: { name: string; email: string; password: string }) {
  return apiFetch<AuthResponse>("/auth/register", { method: "POST", body: JSON.stringify(body), auth: false });
}

export function loginApi(body: { email: string; password: string }) {
  return apiFetch<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify(body), auth: false });
}

export function meApi() {
  return apiFetch<{ user: AuthUser }>("/auth/me", { method: "GET", auth: true });
}

export function updateProfileApi(body: { name: string }) {
  // backend จะคืน user + accessToken ใหม่ (เพราะ name อยู่ใน JWT payload)
  return apiFetch<AuthResponse>("/auth/me", { method: "PATCH", auth: true, body: JSON.stringify(body) });
}