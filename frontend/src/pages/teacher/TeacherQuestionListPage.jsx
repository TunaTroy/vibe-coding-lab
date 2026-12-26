import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import PageShell from "../../components/layout/PageShell";
import StatusBadge, { questionStatuses } from "../../components/teacher/StatusBadge";
import { difficultyLabels, questionTypes } from "../../components/teacher/questionFormModel";
import { actionClass, panelClass, primaryClass, QuestionField, TeacherHeading } from "../../components/teacher/teacherUi";
import useAuthoringLevels from "../../components/teacher/useAuthoringLevels";
import { listTeacherQuestions, questionActionError } from "../../services/teacherQuestionService";

export default function TeacherQuestionListPage({ reviewQueue = false }) {
  const { user } = useAuth();
  const { levels, loading: loadingLevels, error: levelsError, refresh } = useAuthoringLevels();
  const [levelId, setLevelId] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [pages, setPages] = useState([]);
  const [request, setRequest] = useState(0);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ items: [], next: null });
  const [error, setError] = useState("");
  const status = reviewQueue ? "IN_REVIEW" : filterStatus;
  const before = pages.at(-1);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    listTeacherQuestions({ levelId, status, before }).then(result => {
      if (active) { setData(result); setLoading(false); }
    }, failure => {
      if (active) { setError(questionActionError(failure).message); setLoading(false); }
    });
    return () => { active = false; };
  }, [levelId, status, before, request]);

  return (
    <PageShell>
      <div className="space-y-4">
        <TeacherHeading title={reviewQueue ? "Hàng đợi duyệt" : "Ngân hàng câu hỏi"}>
          {user.role === "TEACHER" && <Link className={primaryClass} to="/teacher/questions/new">Tạo câu hỏi</Link>}
          {user.role === "ADMIN" && <Link className={actionClass}
            to={reviewQueue ? "/teacher/questions" : "/teacher/questions/review"}>
            {reviewQueue ? "Tất cả câu hỏi" : "Hàng đợi duyệt"}
          </Link>}
        </TeacherHeading>
        <div className={`${panelClass} grid gap-4 sm:grid-cols-2`}>
          <QuestionField label="Lọc theo Level" as="select" value={levelId} disabled={loadingLevels || Boolean(levelsError)}
            onChange={event => { setLevelId(event.target.value); setPages([]); }}>
            <option value="">Tất cả Level</option>
            {levels.map(level => <option key={level.id} value={level.id}>Level {level.order} · {level.name}</option>)}
          </QuestionField>
          {!reviewQueue && <QuestionField label="Lọc theo trạng thái" as="select" value={filterStatus}
            onChange={event => { setFilterStatus(event.target.value); setPages([]); }}>
            <option value="">Tất cả trạng thái</option>
            {Object.entries(questionStatuses).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
          </QuestionField>}
          {levelsError && <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-error sm:col-span-2">
            <span>Không tải được danh sách Level. {levelsError}</span>
            <button type="button" className={actionClass} onClick={refresh}>Tải lại Level</button>
          </div>}
        </div>

        <section aria-label="Danh sách câu hỏi" aria-busy={loading} className={panelClass}>
          {loading ? <p role="status" className="text-muted">Đang tải câu hỏi…</p>
            : error ? <div role="alert" className="space-y-3 text-error">
              <p>{error}</p><button type="button" className={actionClass} onClick={() => setRequest(value => value + 1)}>Thử lại</button>
            </div>
            : data.items.length ? (
              <ul className="divide-y divide-line">
                {data.items.map(question => {
                  const level = levels.find(item => item.id === question.levelId);
                  return <li key={question.id}>
                    <Link to={`/teacher/questions/${question.id}`}
                      className="flex min-h-11 min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg px-2 py-3 hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus">
                      <div className="min-w-0 max-w-full [overflow-wrap:anywhere]">
                        <p className="font-semibold text-ink">{question.prompt}</p>
                        <p className="text-sm text-muted">
                          {level && `Level ${level.order} · `}{questionTypes[question.type]} · {difficultyLabels[question.difficulty]}
                        </p>
                      </div>
                      <StatusBadge status={question.status} />
                    </Link>
                  </li>;
                })}
              </ul>
            ) : <p role="status" className="text-muted">{reviewQueue ? "Chưa có câu hỏi chờ duyệt." : "Không có câu hỏi trong danh sách này."}</p>}
          {(pages.length > 0 || (!loading && !error && data.next)) && (
            <nav aria-label="Phân trang câu hỏi" className="mt-4 flex flex-wrap items-center gap-2">
              <button type="button" className={actionClass} disabled={loading || pages.length === 0}
                onClick={() => setPages(current => current.slice(0, -1))}>Trang trước</button>
              <span className="px-1 text-sm text-muted">Trang {pages.length + 1}</span>
              <button type="button" className={actionClass} disabled={loading || Boolean(error) || !data.next}
                onClick={() => setPages(current => [...current, data.next])}>Trang sau</button>
            </nav>
          )}
        </section>
      </div>
    </PageShell>
  );
}
