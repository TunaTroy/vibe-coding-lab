import { apiFetch } from "./api";

const freezeKey = userId => `dashboard:pending-freeze:${userId}`;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function getFreezePurchaseId(userId) {
  const requestId = crypto.randomUUID();
  try {
    const key = freezeKey(userId);
    const storage = globalThis.sessionStorage;
    if (!storage) return requestId;
    const pending = storage.getItem(key);
    if (pending && uuidPattern.test(pending)) return pending;
    storage.setItem(key, requestId);
  } catch {
    // The open dialog retains the request ID when storage is blocked.
  }
  return requestId;
}

export function clearFreezePurchaseId(userId, requestId) {
  try {
    const key = freezeKey(userId);
    const storage = globalThis.sessionStorage;
    if (!storage) return;
    if (storage.getItem(key) === requestId) storage.removeItem(key);
  } catch {
    // A later replay of the same ID remains safe.
  }
}

export const fetchDashboard = () => apiFetch("/api/dashboard");
export const checkIn = () => apiFetch("/api/streak/check-in", { method: "POST" });

export const buyStreakFreeze = (requestId) =>
  apiFetch("/api/streak/freeze/buy", { method: "POST", body: { requestId } });

export const claimMilestone = (id) =>
  apiFetch(`/api/milestones/${encodeURIComponent(id)}/claim`, { method: "POST" });

export const fetchOutcomesLeaderboard = (period, metric) =>
  apiFetch(`/api/leaderboard?${new URLSearchParams({ period, metric })}`);
