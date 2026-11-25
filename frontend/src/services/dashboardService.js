import { apiFetch } from "./api";

export const fetchDashboard = () => apiFetch("/api/dashboard");
export const checkIn = () => apiFetch("/api/streak/check-in", { method: "POST" });

export const buyStreakFreeze = (requestId) =>
  apiFetch("/api/streak/freeze/buy", { method: "POST", body: { requestId } });

export const claimMilestone = (id) =>
  apiFetch(`/api/milestones/${encodeURIComponent(id)}/claim`, { method: "POST" });

export const fetchOutcomesLeaderboard = (period, metric) =>
  apiFetch(`/api/leaderboard?${new URLSearchParams({ period, metric })}`);
