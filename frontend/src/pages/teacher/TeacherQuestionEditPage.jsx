import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import PageShell from "../../components/layout/PageShell";
import { describeAnswer } from "../../components/quiz/answerReview";
import QuestionForm from "../../components/teacher/QuestionForm";
import QuestionPreview from "../../components/teacher/QuestionPreview";
import QuestionReviewActions from "../../components/teacher/QuestionReviewActions";
import StatusBadge from "../../components/teacher/StatusBadge";
import {
  difficultyLabels, emptyQuestion, levelQuestionTypes, questionFromRecord, questionTypes, runQuestionAction, validateQuestion,
} from "../../components/teacher/questionFormModel";
import { actionClass, panelClass, primaryClass, TeacherHeading } from "../../components/teacher/teacherUi";
import useAuthoringLevels from "../../components/teacher/useAuthoringLevels";
import {
  archiveTeacherQuestion, createTeacherQuestion, editTeacherQuestion, getTeacherQuestion,
  publishTeacherQuestion, questionActionError, rejectTeacherQuestion, submitTeacherQuestion,
} from "../../services/teacherQuestionService";

const messages = {
  submit: "Đã gửi câu hỏi để duyệt.",
  publish: "Đã xuất bản câu hỏi.",
  reject: "Đã trả câu hỏi về bản nháp.",
  archive: "Đã lưu trữ câu hỏi.",
};

function GradingDetails({ question }) {
  return (
    <section aria-label="Nội dung chấm điểm" className={`${panelClass} space-y-3 [overflow-wrap:anywhere]`}>
      <h2 className="font-display text-lg font-bold text-ink">Nội dung chấm điểm</h2>
      <dl className="space-y-3">
        <div><dt className="text-sm font-semibold text-muted">Đáp án đúng</dt>
          <dd className="mt-1 text-ink">{describeAnswer(question, question.correctAnswer)}</dd></div>
        {question.type === "FILL_BLANK" && <div>
          <dt className="text-sm font-semibold text-muted">Các đáp án chấp nhận</dt>
          <dd className="mt-1 text-ink">{question.payload.acceptedAnswers.join(" / ")}</dd>
        </div>}
        <div><dt className="text-sm font-semibold text-muted">Lời giải</dt>
          <dd className="mt-1 whitespace-pre-wrap text-ink">{question.payload.explanation}</dd></div>
      </dl>
    </section>
  );
}

function QuestionEditor({ id }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { levels, loading: loadingLevels, error: levelsError, refresh: refreshLevels } = useAuthoringLevels(!id);
  const [record, setRecord] = useState(null);
  const [question, setQuestion] = useState(null);
  const [levelId, setLevelId] = useState("");
  const [request, setRequest] = useState(0);
  const [loading, setLoading] = useState(Boolean(id));
  const [loadError, setLoadError] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [failure, setFailure] = useState("");
  const [conflict, setConflict] = useState(null);
  const running = useRef(false);
  const [busy, setBusy] = useState(false);
  const formRef = useRef(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setLoadError("");
    getTeacherQuestion(id).then(result => {
      if (!active) return;
      setRecord(result);
      setQuestion(questionFromRecord(result));
      setLevelId(result.levelId);
      setLoading(false);
    }, error => {
      if (!active) return;
      setLoadError(questionActionError(error).message);
      setLoading(false);
    });
    return () => { active = false; };
  }, [id, request]);

  const editable = user.role === "TEACHER" && (!id || record?.status === "DRAFT");
  const dirty = editable && record && JSON.stringify(question) !== JSON.stringify(questionFromRecord(record));
  const blocked = busy || Boolean(conflict);
  const levelOptions = record?.level ? [record.level] : levels;

  function changeLevel(nextId) {
    const level = levels.find(item => item.id === nextId);
    setLevelId(nextId);
    setQuestion(level ? emptyQuestion(levelQuestionTypes[level.order]) : null);
    setErrors({});
    setFailure("");
  }

  async function reloadConflict() {
    try {
      const latest = await getTeacherQuestion(id);
      setConflict({ latest });
    } catch (error) {
      setConflict({ error: questionActionError(error).message });
    }
  }

  function acceptLatest() {
    const latest = conflict.latest;
    setRecord(latest);
    setQuestion(questionFromRecord(latest));
    setLevelId(latest.levelId);
    setConflict(null);
    setErrors({});
    setFailure("");
    setMessage("Đã mở nội dung mới nhất từ máy chủ.");
  }

  function perform(action, onSuccess) {
    return runQuestionAction(running, async () => {
      setBusy(true);
      setMessage("");
      setFailure("");
      try {
        onSuccess(await action());
      } catch (error) {
        const display = questionActionError(error);
        setFailure(display.message);
        if (display.refresh && id) await reloadConflict();
        if (error.status === 400 && error.errors?.levelId) {
          setErrors(current => ({ ...current, levelId: "Chọn lại Level." }));
        }
      } finally {
        setBusy(false);
      }
    });
  }

  function applyResult(updated, feedback) {
    const result = { ...record, ...updated };
    setRecord(result);
    setQuestion(questionFromRecord(result));
    setErrors({});
    setMessage(feedback);
  }

  function save(event) {
    event.preventDefault();
    if (blocked || !question || !levelId) return;
    const validated = validateQuestion(question);
    setErrors(validated.errors);
    if (Object.keys(validated.errors).length) {
      setFailure("Kiểm tra các trường được đánh dấu trước khi lưu.");
      requestAnimationFrame(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus());
      return;
    }
    perform(
      () => id ? editTeacherQuestion(id, record.version, validated.question) : createTeacherQuestion(levelId, validated.question),
      result => {
        if (id) applyResult(result, "Đã lưu bản nháp.");
        else navigate(`/teacher/questions/${result.id}`, { replace: true });
      },
    );
  }

  function moderate(action, reason) {
    if (blocked || (action === "submit" && dirty)) return;
    const methods = {
      submit: submitTeacherQuestion, publish: publishTeacherQuestion, reject: rejectTeacherQuestion, archive: archiveTeacherQuestion,
    };
    perform(() => methods[action](id, record.version, reason), updated => applyResult(updated, messages[action]));
  }

  function revise() {
    if (blocked) return;
    perform(() => createTeacherQuestion(levelId, questionFromRecord(record), record.id),
      result => navigate(`/teacher/questions/${result.id}`));
  }

  return (
    <PageShell>
      <div className="space-y-4">
        <Link to="/teacher/questions" className={actionClass}>Về ngân hàng câu hỏi</Link>
        <TeacherHeading title={id ? "Chi tiết câu hỏi" : "Tạo câu hỏi"}>
          {record && <StatusBadge status={record.status} />}
        </TeacherHeading>
        {loading && <p role="status" className={panelClass}>Đang tải câu hỏi…</p>}
        {loadError && <div role="alert" className={`${panelClass} space-y-3 text-error`}>
          <p>{loadError}</p><button type="button" className={actionClass} onClick={() => setRequest(value => value + 1)}>Thử lại</button>
        </div>}
        {!id && loadingLevels && <p role="status" className={panelClass}>Đang tải Level…</p>}
        {levelsError && <div role="alert" className={`${panelClass} space-y-3 text-error`}>
          <p>{levelsError}</p><button type="button" className={actionClass} onClick={refreshLevels}>Tải lại Level</button>
        </div>}
        {!id && !loadingLevels && !levelsError && !levels.length && <p role="status" className={panelClass}>Chưa có Level Present Simple để soạn câu hỏi.</p>}

        {record?.reviewNote && <section aria-label="Phản hồi duyệt" className={`${panelClass} border-error [overflow-wrap:anywhere]`}>
          <h2 className="font-display text-lg font-bold text-ink">Lý do trả về</h2>
          <p className="mt-1 whitespace-pre-wrap text-ink">{record.reviewNote}</p>
        </section>}
        {failure && <p role="alert" className={`${panelClass} border-error text-error`}>{failure}</p>}
        {message && <p role="status" className={`${panelClass} text-success`}>{message}</p>}
        {conflict && <div className={`${panelClass} space-y-3`}>
          <p role="status">
            {conflict.latest
              ? "Đã tải bản mới nhất. Nội dung đang nhập vẫn được giữ cho đến khi bạn chọn mở bản trên máy chủ."
              : `Chưa tải được bản mới nhất. ${conflict.error}`}
          </p>
          {conflict.latest ? <button type="button" className={actionClass} onClick={acceptLatest}>Mở bản mới nhất</button>
            : <button type="button" className={actionClass} disabled={busy} onClick={() => {
              runQuestionAction(running, async () => { setBusy(true); try { await reloadConflict(); } finally { setBusy(false); } });
            }}>Tải lại câu hỏi</button>}
        </div>}

        {record && <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-muted">
            Level {record.level.order} · {questionTypes[record.type]} · {difficultyLabels[record.difficulty]}
          </p>
          {user.role === "TEACHER" && record.status === "PUBLISHED" &&
            <button type="button" disabled={blocked} className={primaryClass} onClick={revise}>Tạo bản sửa</button>}
          <QuestionReviewActions role={user.role} status={record.status} dirty={Boolean(dirty)} busy={blocked} onAction={moderate} />
        </div>}

        {editable && !loading && (!id ? Boolean(levels.length) && !loadingLevels : Boolean(record)) && (
          <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]">
            <div ref={formRef} className="min-w-0">
              <QuestionForm question={question} levelId={levelId} levels={levelOptions} levelLocked={Boolean(id)}
                onLevel={changeLevel} onChange={setQuestion} onSave={save} busy={busy} blocked={blocked} errors={errors} />
            </div>
            {question && <QuestionPreview question={question} />}
          </div>
        )}
        {!editable && record && <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <QuestionPreview question={question} />
          <GradingDetails question={question} />
        </div>}
      </div>
    </PageShell>
  );
}

export default function TeacherQuestionEditPage() {
  const { id } = useParams();
  return <QuestionEditor key={id ?? "new"} id={id} />;
}
