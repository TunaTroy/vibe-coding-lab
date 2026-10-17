import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";

import PageShell from "../components/layout/PageShell";
import AnswerReviewQuestion from "../components/quiz/AnswerReviewQuestion";
import { countReviewedCorrect } from "../components/quiz/answerReview";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../services/api";
import { fetchLevelAttempt } from "../services/levelService";
import { reconcileMatchingDrafts } from "../services/matchingDrafts";

export default function LevelAttemptReviewPage() {
  const { levelId = "", attemptId = "" } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [attempt, setAttempt] = useState(null);
  const [error, setError] = useState("");
  const questionRef = useRef(null);

  useEffect(() => {
    if (!user) return undefined;
    let mounted = true;
    setAttempt(null);
    setError("");
    fetchLevelAttempt(attemptId)
      .then((response) => {
        if (!mounted) return;
        if (response.status !== "COMPLETED" || response.level.id !== levelId) {
          setError("Bài làm này chưa sẵn sàng để xem lại.");
          return;
        }
        reconcileMatchingDrafts(user.id, response);
        setAttempt(response);
      })
      .catch((cause) => mounted && setError(getErrorMessage(cause)));
    return () => { mounted = false; };
  }, [attemptId, levelId, user?.id]);

  const total = attempt?.questions.length ?? 0;
  const requested = Number(searchParams.get("q") ?? 1);
  const index = Number.isInteger(requested) && requested >= 1 && requested <= total ? requested - 1 : 0;
  const question = attempt?.questions[index];
  useEffect(() => { if (question) questionRef.current?.focus(); }, [question?.id]);

  if (!user) return null;
  const handleLogout = async () => { await logout(); navigate("/login"); };
  const knownTenseId = attempt?.level.tenseId || location.state?.tenseId;
  const levelListPath = knownTenseId ? `/tenses/${knownTenseId}/levels` : "/tenses";
  const goTo = (position) => setSearchParams({ q: String(position) });

  return (
    <PageShell user={user} onLogout={handleLogout} active="levels">
      <main className="mx-auto max-w-4xl pb-12">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={() => navigate(`/play/${levelId}?completed=${attemptId}`)} className="min-h-11 min-w-11 rounded-lg px-3 font-sans text-sm text-muted transition-colors hover:text-accent">← Kết quả</button>
          <button type="button" onClick={() => navigate(levelListPath)} className="min-h-11 min-w-11 rounded-lg px-3 font-sans text-sm text-muted transition-colors hover:text-accent">Danh sách level →</button>
        </div>

        <header className="mb-6 rounded-2xl border border-line bg-surface p-5 sm:p-7">
          <p className="font-sans text-sm font-bold text-accent">Học từ trận đấu</p>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-ink sm:text-3xl">Xem lại bài làm · Level {attempt?.level.order ?? ""}</h1>
          {attempt && <p className="mt-2 text-sm text-muted">{attempt.result.score} điểm · {countReviewedCorrect(attempt.questions)}/{total} câu đúng</p>}
        </header>

        {error && <Card className="p-6 text-ink" role="alert">{error}</Card>}
        {!error && !attempt && <p className="py-12 text-center font-sans text-sm text-muted" role="status">Đang tải bài làm...</p>}
        {attempt && !question && <Card className="p-6 text-ink" role="alert">Bài làm chưa có câu hỏi để xem lại.</Card>}

        {question && (
          <>
            <nav aria-label="Chọn câu hỏi để xem lại" className="mb-5 flex flex-wrap gap-2">
              {attempt.questions.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goTo(i + 1)}
                  aria-label={`Câu ${i + 1}: ${item.review?.isCorrect ? "đúng" : "chưa đúng"}`}
                  aria-current={i === index ? "step" : undefined}
                  className={`flex h-11 w-11 items-center justify-center rounded-lg border font-sans text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${i === index ? "border-selected bg-selected-soft text-selected" : item.review?.isCorrect ? "border-success bg-success-soft text-success hover:border-emerald-300" : "border-error bg-error-soft text-error hover:border-error"}`}
                >{i + 1}</button>
              ))}
            </nav>

            <div ref={questionRef} tabIndex={-1} className="outline-none" aria-label={`Câu ${index + 1} trên ${total}`}>
              <Card shine className="border border-line p-5 sm:p-8"><AnswerReviewQuestion question={question} /></Card>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <Button className="min-h-11" variant="secondary" onClick={() => goTo(index)} disabled={index === 0}>← Câu trước</Button>
              <span className="font-sans text-sm font-bold text-accent" aria-live="polite">Câu {index + 1} / {total}</span>
              <Button className="min-h-11" onClick={() => goTo(index + 2)} disabled={index === total - 1}>Câu tiếp →</Button>
            </div>
          </>
        )}
      </main>
    </PageShell>
  );
}
