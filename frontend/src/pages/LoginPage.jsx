import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Crest } from "../components/layout/PageShell";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import GoogleLoginButton from "../components/ui/GoogleLoginButton";
import Input from "../components/ui/Input";
import Reveal from "../components/ui/Reveal";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../services/api";

/* ============================================================
   LoginPage — refactor: nhận auth từ Context (bản gốc nhận qua
   props onLogin/onGoogleLogin từ App.jsx).
   ============================================================ */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function LoginPage() {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    const errs = {};
    if (!EMAIL_RE.test(email)) errs.email = "Email không đúng định dạng.";
    if (!password) errs.password = "Vui lòng nhập mật khẩu.";
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/home", { replace: true });
    } catch (err) {
      if (err?.status === 400 && err.errors) {
        setFieldErrors({
          email: err.errors.email?.[0],
          password: err.errors.password?.[0],
        });
      }
      setServerError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (idToken) => {
    setGoogleLoading(true);
    setServerError("");
    try {
      await loginWithGoogle(idToken);
      navigate("/home", { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 py-10">
      <div className="arena-bg" aria-hidden />
      <div className="arena-glow" aria-hidden />
      <div className="arena-noise" aria-hidden />

      <Reveal className="relative z-10 w-full max-w-md">
        <Card shine className="p-5 sm:p-8 border border-line">
          <div className="text-center mb-7">
            <Crest className="w-12 h-14 mx-auto" />
            <h1 className="font-display mt-4 text-2xl font-extrabold text-ink">
              Old Trafford <span className="text-accent">Academy</span>
            </h1>
            <p className="mt-1 font-sans text-sm text-accent">
              Vibe English Lab
            </p>
          </div>

          {serverError && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-error bg-error-soft px-4 py-3 text-sm text-error"
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              label="Email"
              type="email"
              placeholder="hocvien@vibemail.vn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldErrors.email}
              autoComplete="email"
            />
            <Input
              label="Mật khẩu"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldErrors.password}
              autoComplete="current-password"
            />
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={submitting}
            >
              {submitting ? "Đang đăng nhập..." : "Đăng nhập"}
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-selected-soft" />
            <span className="text-sm text-muted">
              hoặc
            </span>
            <span className="h-px flex-1 bg-selected-soft" />
          </div>

          <GoogleLoginButton
            onSuccess={handleGoogleSuccess}
            disabled={googleLoading}
          />

          <p className="mt-6 text-center text-sm text-muted">
            Chưa có tài khoản?{" "}
            <Link
              to="/register"
              className="inline-flex min-h-11 items-center font-bold text-accent hover:underline underline-offset-4"
            >
              Đăng ký ngay
            </Link>
          </p>
        </Card>

        <p className="mt-4 text-center text-sm text-muted">
          Học vui mỗi ngày · Tiến bộ từng trận
        </p>
      </Reveal>
    </div>
  );
}
