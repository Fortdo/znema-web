// services/trialApi.ts
import { apiFetch } from "./api";

export type TrialStatus = "unused" | "active" | "paused" | "expired";

export type TrialMeResponse = {
  status: TrialStatus;
  isTrialActive: boolean;
  alreadyUsed: boolean;
  trialUntil: string | null;
  minutesRemaining: number;
};

export function trialMeApi() {
  return apiFetch<TrialMeResponse>("/trial/me", { method: "GET", auth: true });
}

export function trialStartApi() {
  return apiFetch<TrialMeResponse>("/trial/start", { method: "POST", auth: true });
}

export function trialPauseApi() {
  return apiFetch<TrialMeResponse>("/trial/pause", { method: "POST", auth: true });
}
