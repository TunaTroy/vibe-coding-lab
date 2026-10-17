import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import PageShell from "../components/layout/PageShell";
import QuestionRenderer from "../components/quiz/QuestionRenderer";
import { countReviewedCorrect } from "../components/quiz/answerReview";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import ResultModal from "../components/ui/ResultModal";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../services/api";
import { fetchLevelAttempt, saveLevelAnswer, startLevelAttempt, submitLevelAttempt } from "../services/levelService";
import { clearMatchingDrafts, readMatchingDraft, readQuestionDraft, reconcileMatchingDrafts, removeMatchingDraft, supportsClozeDraft, supportsMatchingDraft, supportsTrueFalseDraft, writeMatchingDraft, writeQuestionDraft } from "../services/matchingDrafts";

/* ============================================================
   PlayLevelPage — flow backend THẬT:
   1. Start/resume a server-owned ten-question attempt.
   2. Save each answer on the attempt so refresh restores progress.
   3. Submit the saved attempt for grading and first-pass rewards.
   ============================================================ */

const MAX_STARS = 3; // backend: score≥90→3, ≥70→2, ≥passScore→1

export default function PlayLevelPage() {
  const { levelId = "" } = useParams();
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const completedAttemptId = new URLSearchParams(location.search).get("completed");

  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");

  const [phase, setPhase] = useState("answering"); // answering | selected | submitting | done
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // { [questionId]: optionIndex }
  const [result, setResult] = useState(null);
  const [retryKey, setRetryKey] = useState(0);
  const creditedAttempt = useRef(null);
  const savingAnswer = useRef(false);
  const submittingAttempt = useRef(false);
  const advancedQuestion = useRef(null);
  const [storageWarning, setStorageWarning] = useState(false);

  useEffect(() => {
    if (!user) return undefined;
    let mounted = true;
    setData(null);
    setLoadError("");
    (completedAttemptId ? fetchLevelAttempt(completedAttemptId) : startLevelAttempt(levelId))
      .then((res) => {
        if (!mounted) return;
        if (completedAttemptId && (res.status !== "COMPLETED" || res.level.id !== levelId)) throw new Error("Bài làm này chưa sẵn sàng để xem lại.");
        reconcileMatchingDrafts(user.id, res);
        setStorageWarning(false);
        setData(res);
        const saved = Object.fromEntries(res.questions.filter((q) => q.answer !== null).map((q) => [q.id, q.answer]));
        setAnswers(saved);
        setResult(res.result ?? null);
        if (res.status === "COMPLETED") {
          setIndex(0);
          setPhase("done");
          return;
        }
        const next = res.questions.findIndex((q) => q.answer === null);
        setIndex(next < 0 ? res.questions.length - 1 : next);
        setPhase(next < 0 ? "selected" : "answering");
      })
      .catch((err) => {
        if ([401, 403, 404, 409].includes(err?.status)) clearMatchingDrafts();
        if (mounted) setLoadError(getErrorMessage(err));
      });
    return () => {
      mounted = false;
    };
  }, [levelId, completedAttemptId, retryKey, user?.id]);

  const resetQuiz = () => {
    setPhase("answering");
    setIndex(0);
    setAnswers({});
    setResult(null);
    setSubmitError("");
    setData(null);
    if (completedAttemptId) navigate(`/play/${levelId}`, { replace: true, state: location.state });
    else setRetryKey((key) => key + 1);
  };

  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const knownTenseId = data?.level?.tenseId || location.state?.tenseId;
  const levelListPath = knownTenseId ? `/tenses/${knownTenseId}/levels` : "/tenses";

  if (loadError) {
    return (
      <PageShell user={user} onLogout={handleLogout} active="levels">
        <Card className="p-10 text-center max-w-lg mx-auto">
          <p className="text-3xl" aria-hidden>🟥</p>
          <p className="mt-3 text-sm text-muted">{loadError}</p>
          <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
            <Button variant="secondary" onClick={() => setRetryKey((key) => key + 1)}>
              Thử tải lại
            </Button>
            <Button variant="ghost" onClick={() => navigate(levelListPath)}>
              ← Quay lại danh sách level
            </Button>
          </div>
        </Card>
      </PageShell>
    );
  }

  if (!data) {
    return (
      <PageShell user={user} onLogout={handleLogout} active="levels">
        <div className="flex items-center justify-center py-24">
          <p className="font-sans text-sm text-muted">Đang tải level<span className="cursor-blink">...</span></p>
        </div>
      </PageShell>
    );
  }

  const level = data.level;
  const questions = data.questions;
  const total = questions.length;

  if (total === 0) {
    return (
      <PageShell user={user} onLogout={handleLogout} active="levels">
        <Card className="p-10 text-center max-w-lg mx-auto">
          <p className="text-4xl" aria-hidden>📭</p>
          <h2 className="mt-3 font-display text-xl font-bold text-ink">Level chưa có câu hỏi</h2>
          <p className="mt-2 text-sm text-muted">Bài học này đang được chuẩn bị. Hãy quay lại sau nhé!</p>
          <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
            <Button variant="secondary" onClick={() => setRetryKey((key) => key + 1)}>
              Thử tải lại
            </Button>
            <Button variant="ghost" onClick={() => navigate(levelListPath)}>
              ← Danh sách level
            </Button>
          </div>
        </Card>
      </PageShell>
    );
  }

  const question = questions[index];
  const isLast = index === total - 1;
  const selected = answers[question.id] ?? null;

  const handleSelect = async (optionIndex) => {
    if (phase !== "answering" || savingAnswer.current) return false;
    savingAnswer.current = true;
    setPhase("saving");
    try {
      await saveLevelAnswer(data.id, question.id, optionIndex);
      removeMatchingDraft(user.id, data.id, question.id);
      setAnswers((prev) => ({ ...prev, [question.id]: optionIndex }));
      setSubmitError("");
      setPhase("selected");
      return true;
    } catch (err) {
      if ([401, 403, 404, 409].includes(err?.status)) clearMatchingDrafts();
      setSubmitError(getErrorMessage(err));
      setPhase("answering");
      return false;
    } finally {
      savingAnswer.current = false;
    }
  };

  const handleSubmit = async () => {
    if (submittingAttempt.current || data.status === "COMPLETED") return;
    submittingAttempt.current = true;
    setPhase("submitting");
    try {
      const completed = await submitLevelAttempt(data.id);
      const res = completed.result;
      reconcileMatchingDrafts(user.id, completed);
      setData(completed);
      setResult(res);

      // Backend đã cộng coin vào DB; cập nhật số dư hiển thị trong phiên
      // (GET /auth/me hiện không trả coinBalance — xem MIGRATION.md)
      if (res.coinAwarded > 0 && creditedAttempt.current !== data.id) {
        creditedAttempt.current = data.id;
        refreshUser({ ...user, coinBalance: user.coinBalance + res.coinAwarded });
      }
      setPhase("done");
      navigate(`/play/${levelId}?completed=${data.id}`, { replace: true, state: location.state });
    } catch (err) {
      if ([401, 403, 404, 409].includes(err?.status)) clearMatchingDrafts();
      setSubmitError(getErrorMessage(err));
      setPhase("selected");
    } finally {
      submittingAttempt.current = false;
    }
  };

  const handleNext = () => {
    if (phase !== "selected") return;
    if (!isLast) {
      if (advancedQuestion.current === question.id) return;
      advancedQuestion.current = question.id;
      setIndex((i) => i + 1);
      setPhase("answering");
      return;
    }
    void handleSubmit();
  };

  // Dùng kết quả chấm đã lưu để tính cả các cách viết đúng tương đương.
  const correctCount = result ? countReviewedCorrect(questions) : 0;

  const progressPct = total > 0 ? ((index + (phase !== "answering" ? 1 : 0)) / total) * 100 : 0;

  return (
    <PageShell user={user} onLogout={handleLogout} active="levels">
      <div className="max-w-3xl mx-auto">
        {/* Progress header */}
        <div className="flex items-center gap-4 mb-5">
          <button
            type="button"
            onClick={() => navigate(levelListPath)}
            className="min-h-11 min-w-11 rounded-lg px-2 font-sans text-sm text-ink hover:text-accent transition-colors shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
          >
            ← Level
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 mb-1.5">
              <h2 className="font-display text-base font-bold text-ink">
                Level {level.order} · Đạt {level.passScore} điểm để qua
              </h2>
              <span className="font-sans text-sm text-muted">
                Câu {Math.min(index + 1, total)}/{total}
              </span>
            </div>
            <div className="h-2 rounded-full bg-selected-soft overflow-hidden">
              <div
                className="h-full rounded-full bg-selected transition-all duration-500 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        <Card shine className="p-4 sm:p-6 border border-line">
          <QuestionRenderer
            key={`${user.id}:${data.id}:${question.id}`}
            question={question}
            selected={selected}
            locked={phase !== "answering"}
            onSelect={handleSelect}
            trueFalseInteraction={supportsTrueFalseDraft(data, question) ? {
              initialDraft: readQuestionDraft(user.id, data, question),
              storageWarning,
              onDraftChange: (choice) => setStorageWarning(!writeQuestionDraft(user.id, data, question, choice)),
            } : null}
            clozeInteraction={supportsClozeDraft(data, question) ? {
              initialDraft: readQuestionDraft(user.id, data, question),
              storageWarning,
              onDraftChange: (picks) => setStorageWarning(!writeQuestionDraft(user.id, data, question, picks)),
            } : null}
            matchingInteraction={supportsMatchingDraft(data, question) ? {
              initialDraft: readMatchingDraft(user.id, data, question),
              storageWarning,
              onDraftChange: (picks) => setStorageWarning(!writeMatchingDraft(user.id, data, question, picks)),
            } : null}
          />

          {submitError && (
            <div role="alert" className="mt-5 rounded-xl border border-error bg-error-soft px-4 py-2.5 text-sm text-error">
              {submitError}
            </div>
          )}

          {phase === "selected" && (
            <div className="mt-7">
              <p role="status" className="mb-3 text-sm text-selected">Đã lưu đáp án.</p>
              {/* Vấn đề 4 [14]: gợi ý lý thuyết RIÊNG của từng câu (payload.hint) */}
              <div className="rounded-xl border border-line bg-selected-soft px-4 py-3 text-sm leading-relaxed text-ink">
                <span className="font-bold text-accent">💡 Mẹo lý thuyết: </span>
                {question.payload?.hint || "Đáp án của bạn sẽ được chấm khi nộp bài."}
              </div>
              <div className="mt-4 flex justify-end">
                <Button className="min-h-11" onClick={handleNext}>
                  {isLast ? "Nộp bài 🏁" : "Câu tiếp theo →"}
                </Button>
              </div>
            </div>
          )}

          {phase === "saving" && <p role="status" className="mt-4 min-h-6 text-sm text-muted">Đang lưu đáp án...</p>}

          {phase === "submitting" && (
            <div className="mt-7 flex items-center justify-center gap-3 py-2">
              <p className="font-sans text-sm text-accent">
                Đang chấm điểm<span className="cursor-blink">...</span>
              </p>
            </div>
          )}
        </Card>
      </div>

      {phase === "done" && result && (
        <ResultModal
          stars={result.stars}
          maxStars={MAX_STARS}
          correctCount={correctCount}
          totalQuestions={total}
          coinsEarned={result.coinAwarded ?? 0}
          coinReason={result.coinReason}
          score={result.score}
          passed={result.passed}
          isWeekendBoost={false}
          onReplay={resetQuiz}
          onContinue={() => navigate(levelListPath)}
          onReview={() => navigate(`/play/${levelId}/review/${data.id}`, { state: { tenseId: level.tenseId } })}
        />
      )}
    </PageShell>
  );
}
