import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import PageShell from "../components/layout/PageShell";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Reveal from "../components/ui/Reveal";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../services/api";
import { fetchAllTenses } from "../services/levelService";

/* ============================================================
   TenseSelectPage — tầng điều hướng "Chọn Thì" (Vấn đề 1 [14]).
   GET /api/tenses → card cho mỗi Thì có nội dung (bấm
   vào → /tenses/:tenseId/levels). Các Thì còn lại trong lộ trình
   "12 Thì" CHƯA có data thật → hiển thị ô "Sắp ra mắt" (khoá),
   KHÔNG bịa seed data.
   ============================================================ */

const TOTAL_TENSE_SLOTS = 12; // lộ trình "12 Thì trong Tiếng Anh"

export default function TenseSelectPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tenses, setTenses] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError("");
    fetchAllTenses()
      .then((res) => mounted && setTenses(res.tenses))
      .catch((err) => mounted && setError(getErrorMessage(err)))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, [retryKey]);

  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  // Số ô "Sắp ra mắt" = 12 − số Thì đã có thật trong DB (không âm)
  const lockedCount = Math.max(0, TOTAL_TENSE_SLOTS - tenses.length);

  return (
    <PageShell user={user} onLogout={handleLogout} active="levels">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
          <div>
            <p className="font-sans text-sm text-accent">
              Chương 1 · 12 Thì Trong Tiếng Anh
            </p>
            <h2 className="font-display mt-1 text-3xl font-extrabold text-ink">
              Chọn <span className="text-accent">Thì</span>
            </h2>
          </div>
          <Link to="/home" className="font-sans text-sm text-muted hover:text-accent transition-colors">
            ← Về trang chủ
          </Link>
        </div>
      </Reveal>

      {error && (
        <div role="alert" className="mb-5 rounded-xl border border-error bg-error-soft px-4 py-4 text-center text-sm text-error">
          <p>{error}</p>
          <Button variant="secondary" size="sm" className="mt-3" onClick={() => setRetryKey((key) => key + 1)}>
            Thử lại
          </Button>
        </div>
      )}

      {loading && (
        <p className="py-16 text-center font-sans text-sm text-muted">Đang tải chương học...</p>
      )}

      {!loading && !error && tenses.length === 0 && (
        <Card className="p-8 text-center">
          <p className="text-3xl" aria-hidden>📚</p>
          <p className="mt-3 text-sm text-muted">Chưa có chương học nào. Hãy quay lại sau nhé!</p>
        </Card>
      )}

      {!loading && !error && tenses.length > 0 && <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {/* Trạng thái mở khóa của mỗi Thì do API quyết định. */}
        {tenses.map((tense, i) => (
          <Reveal key={tense.id} delay={i * 80}>
            <Card
              shine={tense.isUnlocked}
              role={tense.isUnlocked ? "button" : undefined}
              tabIndex={tense.isUnlocked ? 0 : undefined}
              onClick={tense.isUnlocked ? () => navigate(`/tenses/${tense.id}/levels`) : undefined}
              onKeyDown={(e) => {
                if (tense.isUnlocked && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  navigate(`/tenses/${tense.id}/levels`);
                }
              }}
              className={`relative p-6 border transition-all duration-300 ${tense.isUnlocked
                ? "border-line cursor-pointer hover:border-line   focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                : "border-line  cursor-not-allowed"}`}
            >
              <div className="flex items-start justify-between">
                <span className={`text-2xl ${tense.isUnlocked ? "" : ""}`} aria-hidden>{tense.isUnlocked ? "⚽" : "🔒"}</span>
                <span className="font-sans text-sm text-muted border border-line rounded px-2 py-0.5">
                  Thì {tense.order}
                </span>
              </div>
              <h3 className={`font-display mt-4 text-xl font-bold   ${tense.isUnlocked ? "text-ink" : "text-muted"}`}>
                {tense.name}
              </h3>
              <p className="mt-1 text-sm text-muted leading-relaxed">
                {tense.isUnlocked ? "Đã có bài học · Sẵn sàng luyện tập" : "Vượt qua Boss của Thì trước để mở khóa"}
              </p>
              {tense.isUnlocked && <div className="mt-5 pt-4 border-t border-line flex items-center justify-between">
                <span className="text-sm font-semibold text-accent">Vào học ngay</span>
                <span className="text-accent text-lg transition-transform duration-200 group-">→</span>
              </div>}
            </Card>
          </Reveal>
        ))}

        {/* Thì chưa có data — khoá "Sắp ra mắt" (không bịa data) */}
        {Array.from({ length: lockedCount }).map((_, i) => (
          <Reveal key={`locked-${i}`} delay={(tenses.length + i) * 60}>
            <Card className="upcoming-tense relative cursor-not-allowed">
              <div className="flex items-start justify-between">
                <span className="text-2xl" aria-hidden>🔒</span>
                <span className="font-sans text-sm text-muted border border-line rounded px-2 py-0.5">
                  Thì {tenses.length + i + 1}
                </span>
              </div>
              <h3 className="font-display mt-4 text-xl font-bold text-muted">
                Sắp ra mắt
              </h3>
              <p className="mt-1 text-sm text-muted leading-relaxed">
                Đang được huấn luyện viên soạn giáo án…
              </p>
              <div className="mt-5 pt-4 border-t border-line">
                <span className="text-sm font-semibold text-muted">Nội dung đang chuẩn bị</span>
              </div>
            </Card>
          </Reveal>
        ))}
      </div>}
    </PageShell>
  );
}
