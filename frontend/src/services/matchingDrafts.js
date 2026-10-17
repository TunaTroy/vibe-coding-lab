// Learner choices only; server snapshots and submitted answers are authoritative.
export const MATCHING_DRAFT_PREFIX = "vibe.matching-draft.v1:";
export const CLOZE_DRAFT_PREFIX = "vibe.cloze-draft.v1:";
export const TRUE_FALSE_DRAFT_PREFIX = "vibe.true-false-draft.v1:";
// Keep the existing owner key so auth/logout and cross-tab invalidation cover
// all supported types, including drafts written before Cloze was introduced.
export const MATCHING_DRAFT_OWNER = "vibe.matching-draft.owner.v1";
const storage = () => { try { return globalThis.localStorage; } catch { return null; } };
const keyFor = (u, a, q, type) => (type === "TRUE_FALSE_NOT_GIVEN" ? TRUE_FALSE_DRAFT_PREFIX : type === "CLOZE" ? CLOZE_DRAFT_PREFIX : MATCHING_DRAFT_PREFIX) + [u, a, q].map(encodeURIComponent).join(":");
const snapshot = q => JSON.stringify(q.type === "TRUE_FALSE_NOT_GIVEN" ? [q.type, q.prompt, q.payload.passage, q.payload.statement] : q.type === "CLOZE" ? [q.type, q.payload.segments, q.payload.bank] : [q.type, q.payload.left, q.payload.right]);
const entries = s => Array.from({ length: s.length }, (_, i) => s.key(i)).filter(k => [MATCHING_DRAFT_PREFIX, CLOZE_DRAFT_PREFIX, TRUE_FALSE_DRAFT_PREFIX].some(prefix => k?.startsWith(prefix)));
const dimensions = q => q.type === "CLOZE" ? [q.payload.segments.length - 1, q.payload.bank.length] : [q.payload.left.length, q.payload.right.length];
export function supportsMatchingDraft(a, q) {
  return a?.status === "ACTIVE" && !a.teachingFallback && a.level?.order === 3 && q?.type === "MATCHING" && q.payload?.left?.length === 4 && q.payload?.right?.length === 4;
}
export function supportsClozeDraft(a, q) {
  return a?.status === "ACTIVE" && a.level?.order === 4 && q?.type === "CLOZE"
    && Array.isArray(q.payload?.segments) && q.payload.segments.length > 1
    && Array.isArray(q.payload?.bank) && q.payload.bank.length >= q.payload.segments.length - 1;
}
export function supportsTrueFalseDraft(a, q) {
  return a?.status === "ACTIVE" && a.level?.order === 5 && q?.type === "TRUE_FALSE_NOT_GIVEN"
    && typeof q.payload?.passage === "string" && !!q.payload.passage.trim()
    && typeof q.payload?.statement === "string" && !!q.payload.statement.trim();
}
const supportsDraft = (a, q) => supportsMatchingDraft(a, q) || supportsClozeDraft(a, q) || supportsTrueFalseDraft(a, q);
const validPicks = (picks, q) => q.type === "TRUE_FALSE_NOT_GIVEN"
  ? picks === null || ["TRUE", "FALSE", "NOT_GIVEN"].includes(picks)
  : validMatchingPicks(picks, ...dimensions(q));
const copyPicks = picks => Array.isArray(picks) ? [...picks] : picks;
export function validMatchingPicks(picks, left, right, unique = true) {
  if (!Array.isArray(picks) || picks.length !== left || !picks.every(n => n === null || (Number.isInteger(n) && n >= 0 && n < right))) return false;
  const assigned = picks.filter(n => n !== null);
  return !unique || new Set(assigned).size === assigned.length;
}
export function clearMatchingDrafts(s = storage()) {
  try { if (s) { entries(s).forEach(k => s.removeItem(k)); s.removeItem(MATCHING_DRAFT_OWNER); } } catch { /* Storage unavailable. */ }
}
export function syncMatchingDraftUser(userId, s = storage()) {
  try {
    if (!s) return;
    if (!userId || s.getItem(MATCHING_DRAFT_OWNER) !== userId) clearMatchingDrafts(s);
    if (userId) s.setItem(MATCHING_DRAFT_OWNER, userId);
  } catch { /* Authentication must not depend on storage. */ }
}
export function removeMatchingDraft(userId, attemptId, questionId, s = storage()) {
  try { for (const type of ["MATCHING", "CLOZE", "TRUE_FALSE_NOT_GIVEN"]) s?.removeItem(keyFor(userId, attemptId, questionId, type)); } catch { /* Best effort. */ }
}
export function reconcileMatchingDrafts(userId, attempt, s = storage()) {
  try {
    if (!s) return;
    for (const key of entries(s)) {
      try {
        const value = JSON.parse(s.getItem(key));
        const q = attempt?.questions?.find(item => item.id === value.questionId);
        if (value.userId !== userId || (value.levelId === attempt?.level?.id &&
          ((attempt.status === "ACTIVE" && value.attemptId !== attempt.id)
            || (value.attemptId === attempt.id && (!supportsDraft(attempt, q) || q.answer !== null))))) s.removeItem(key);
      } catch { s.removeItem(key); }
    }
  } catch { /* Storage unavailable. */ }
}
export function readMatchingDraft(userId, a, q, s = storage(), now = Date.now()) {
  try {
    if (!s || s.getItem(MATCHING_DRAFT_OWNER) !== userId || !supportsDraft(a, q) || q.answer !== null) return null;
    const key = keyFor(userId, a.id, q.id, q.type), raw = s.getItem(key);
    if (!raw) return null;
    const value = JSON.parse(raw);
    if (value.version !== 1 || value.userId !== userId || value.attemptId !== a.id || value.questionId !== q.id || value.levelId !== a.level.id
      || value.snapshot !== snapshot(q) || !Number.isFinite(value.updatedAt) || value.updatedAt > now || now - value.updatedAt > 86400000
      || !validPicks(value.picks, q)) { s.removeItem(key); return null; }
    return copyPicks(value.picks);
  } catch { removeMatchingDraft(userId, a.id, q.id, s); return null; }
}
export function writeMatchingDraft(userId, a, q, picks, s = storage(), now = Date.now()) {
  try {
    if (!s || s.getItem(MATCHING_DRAFT_OWNER) !== userId || !supportsDraft(a, q) || q.answer !== null || !validPicks(picks, q)) return false;
    s.setItem(keyFor(userId, a.id, q.id, q.type), JSON.stringify({ version: 1, userId, attemptId: a.id, levelId: a.level.id,
      questionId: q.id, snapshot: snapshot(q), picks: copyPicks(picks), updatedAt: now }));
    return true;
  } catch { return false; }
}

// Generic names for new consumers; existing Matching/auth callers stay compatible.
export const readQuestionDraft = readMatchingDraft;
export const writeQuestionDraft = writeMatchingDraft;
