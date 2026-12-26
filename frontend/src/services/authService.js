import { apiFetch, toApiError } from "./api";

/* ============================================================
   Auth service — gọi backend Express THẬT (mount tại /auth).
   Auth hoàn toàn qua httpOnly cookie `token` (credentials: 'include'):
   - KHÔNG đọc/ghi localStorage cho user/token/password.
   - Google Login: Google Identity Services (GSI) script thật của
     Google → nhận credentialResponse.credential (idToken thật)
     → POST /auth/google { idToken }.
   ============================================================ */

/** User từ backend — /auth/me không kèm coinBalance nên gán 0. */
function normalizeUser(wire) {
  return {
    id: wire?.id ?? "",
    email: wire?.email ?? "",
    role: wire?.role ?? "STUDENT",
    coinBalance: typeof wire?.coinBalance === "number" ? wire.coinBalance : 0,
  };
}

/* ---------------- login / register / logout / me ---------------- */

/** POST /auth/login — body loginSchema { email, password } → 200 { message, user } + set cookie. */
export async function login(email, password) {
  const data = await apiFetch("/auth/login", {
    method: "POST",
    body: { email, password },
  });
  return normalizeUser(data.user);
}

/** POST /auth/register — body registerSchema { email, password ≥ 8 ký tự } → 201 { message, user }. */
export async function register(email, password) {
  const data = await apiFetch("/auth/register", {
    method: "POST",
    body: { email, password },
  });
  return normalizeUser(data.user);
}

/** POST /auth/logout — backend clearCookie('token') → 200 { message }. */
export async function logout() {
  await apiFetch("/auth/logout", { method: "POST" });
}

/**
 * GET /auth/me (requireAuth) → { user: { id, email, role } }.
 * Khôi phục phiên từ cookie khi mở app; 401/lỗi mạng → null (chưa đăng nhập).
 * @returns {Promise<import('../types/index').User | null>}
 */
export async function restoreSession({ onUnauthorized } = {}) {
  try {
    const data = await apiFetch("/auth/me");
    return normalizeUser(data.user);
  } catch (error) {
    if (error?.status === 401) onUnauthorized?.();
    return null;
  }
}

/**
 * POST /auth/google { idToken } → backend verify → set cookie → { message, user }.
 * idToken lấy từ callback của GoogleLoginButton (renderButton).
 */
export async function loginWithGoogle(idToken) {
  if (!idToken) {
    throw toApiError(401, "Google không trả về credential.");
  }
  const data = await apiFetch("/auth/google", {
    method: "POST",
    body: { idToken },
  });
  return normalizeUser(data.user);
}
