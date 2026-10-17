import { useEffect, useRef } from "react";
import Button from "./Button";
import Card from "./Card";
import { coinReasonText } from "../../services/coinReason";

/* ============================================================
   ResultModal — refactor từ components/reusable/ResultModal.jsx
   (kèm StarRating — trước là file riêng, nay ghép vào vì chỉ
   dùng duy nhất ở modal kết quả).
   ============================================================ */

function Star({ filled, delayMs }) {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 24 24"
      aria-hidden="true"
      style={{ animationDelay: `${delayMs}ms` }}
      fill={filled ? "var(--color-gold-bright)" : "none"}
      stroke={filled ? "var(--color-gold-dark)" : "var(--color-muted)"}
      strokeWidth="1.4"
      strokeLinejoin="round"
    >
      <path d="M12 2l2.9 6.26L21.5 9.3l-4.75 4.4 1.15 6.8L12 17.3l-5.9 3.2 1.15-6.8L2.5 9.3l6.6-1.04L12 2z" />
    </svg>
  );
}

export default function ResultModal({
  stars,
  maxStars,
  correctCount,
  totalQuestions,
  coinsEarned,
  coinReason,
  score,
  passed: passedResult,
  isWeekendBoost,
  onReplay,
  onContinue,
  onReview,
}) {
  const passed = passedResult ?? stars > 0;
  const dialogRef = useRef(null);

  // This effect only manages the completed-result dialog, never quiz state.
  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const dialog = dialogRef.current;
    const focusable = () => [...dialog.querySelectorAll('button:not(:disabled), a[href], [tabindex="0"]')];
    const containFocus = (event) => {
      if (!dialog.contains(event.target)) dialog.focus({ preventScroll: true });
    };
    const handleTab = (event) => {
      if (event.key !== "Tab") return;
      const items = focusable();
      const first = items[0];
      const last = items[items.length - 1];
      if (!first) { event.preventDefault(); return; }
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialog)) {
        event.preventDefault(); first.focus();
      }
    };
    document.body.style.overflow = "hidden";
    dialog.focus({ preventScroll: true });
    document.addEventListener("focusin", containFocus);
    dialog.addEventListener("keydown", handleTab);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("focusin", containFocus);
      dialog.removeEventListener("keydown", handleTab);
      if (previousFocus?.isConnected && !previousFocus.disabled) previousFocus.focus({ preventScroll: true });
    };
  }, []);

  return (
    <div
      className="result-overlay fixed inset-0 z-50 flex items-center justify-center p-4"
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Kết quả bài học"
    >
      <Card shine className="result-card w-full max-w-md p-5 sm:p-8 text-center">
        <p className="font-sans text-sm text-accent">
          {passed ? "Trận đấu kết thúc" : "Cùng ôn lại và thử tiếp nhé"}
        </p>
        <h2 className="font-display mt-2 text-3xl font-extrabold text-accent">
          {passed ? "Chiến thắng!" : "Chưa đạt"}
        </h2>

        <p className="result-score mt-4">{score ?? correctCount * 10}<span className="text-lg text-muted">/100 điểm</span></p>
        <p className="mt-1 text-base text-ink">{correctCount}/{totalQuestions} câu đúng · {passed ? "Đã vượt Level" : "Chưa vượt Level"}</p>

        <div className="result-stars mt-4" aria-label={`${stars}/${maxStars} sao`}>
          {Array.from({ length: maxStars }, (_, i) => (
            <Star key={i} filled={i < stars} delayMs={250 + i * 220} />
          ))}
        </div>

        {/* Thống kê */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-line bg-surface-muted px-4 py-3">
            <p className="font-sans text-2xl font-bold text-ink">
              {correctCount}
              <span className="text-base text-muted">/{totalQuestions}</span>
            </p>
            <p className="mt-0.5 text-sm text-muted">Câu đúng</p>
          </div>
          <div className="rounded-xl border border-line bg-surface-muted px-4 py-3">
            <p className="font-sans text-2xl font-bold text-accent">
              +{coinsEarned.toLocaleString("vi-VN")}
            </p>
            <p className="mt-0.5 text-sm text-muted">
              Coin chinh phục {isWeekendBoost && <span className="text-crimson font-bold">×2 🔥</span>}
            </p>
          </div>
        </div>

        <p className="mt-3 text-sm text-muted">{stars}/{maxStars} sao</p>
        <p className="mt-2 rounded-xl border border-line bg-surface-muted px-4 py-3 text-sm text-ink" role="status">{coinReasonText(coinReason, coinsEarned)}</p>
        <div className="mt-7 flex flex-col gap-2.5">
          {onReview && <Button size="lg" onClick={onReview} className="w-full">Xem lại bài làm</Button>}
          <Button variant="secondary" size="lg" onClick={onContinue}>
            Tiếp tục hành trình ⚽
          </Button>
          <Button variant="secondary" onClick={onReplay}>
            Làm lại level này
          </Button>
        </div>
      </Card>
    </div>
  );
}
