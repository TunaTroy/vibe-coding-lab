import { apiFetch } from "./api";

/* ============================================================
   Level service — gọi backend THẬT (mount tại /api/levels, requireAuth).
   Routes (src/routes/levelRoutes.ts):
     GET  /api/levels/              → { levels }
     GET  /api/levels/first         → { id, order }
     GET  /api/levels/:id/questions → { level, questions }
     POST /api/levels/:id/submit    → { score, stars, coinAwarded, correctAnswers }
   ============================================================ */

/** Danh sách level + tiến độ (isUnlocked, starsEarned do backend tính). */
export async function fetchAllLevels() {
  return apiFetch("/api/levels/");
}

/** Danh sách Thì (GET /api/tenses) → { tenses: [{id, code, name, order}] }. */
export async function fetchAllTenses() {
  return apiFetch("/api/tenses/");
}

/** Level của một Thì (GET /api/tenses/:tenseId/levels) → { levels }. */
export async function fetchLevelsByTense(tenseId) {
  return apiFetch(`/api/tenses/${tenseId}/levels`);
}

/** Legacy development teaching endpoint; the play page uses attempts. */
export async function fetchLevelQuestions(levelId) {
  return apiFetch(`/api/levels/${levelId}/questions`);
}

/**
 * Legacy development teaching submission.
 * @param {string} levelId
 * @param {{ questionId: string, answer: string|number }[]} answers
 * @returns {Promise<import('../types/index').SubmitLevelResult>}
 */
export async function submitLevel(levelId, answers) {
  // submitLevelSchema: { levelId: string, answers: [{ questionId, answer: string|number }] }
  return apiFetch(`/api/levels/${levelId}/submit`, {
    method: "POST",
    body: { levelId, answers },
  });
}

export const startLevelAttempt = (levelId) =>
  apiFetch(`/api/levels/${encodeURIComponent(levelId)}/attempts`, { method: "POST" });

export const fetchLevelAttempt = (attemptId) =>
  apiFetch(`/api/levels/attempts/${encodeURIComponent(attemptId)}`);

export const fetchCompletedLevelAttempts = (tenseId) =>
  apiFetch(`/api/levels/attempts/completed/${encodeURIComponent(tenseId)}`);

export const saveLevelAnswer = (attemptId, questionId, answer) =>
  apiFetch(`/api/levels/attempts/${encodeURIComponent(attemptId)}/answers`, {
    method: "PUT", body: { questionId, answer },
  });

export const submitLevelAttempt = (attemptId) =>
  apiFetch(`/api/levels/attempts/${encodeURIComponent(attemptId)}/submit`, { method: "POST" });
