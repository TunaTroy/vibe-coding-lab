import { useState } from "react";
import QuestionRenderer from "../quiz/QuestionRenderer";
import { publicQuestion } from "./questionFormModel";
import { actionClass, panelClass } from "./teacherUi";

function PreviewPlayer({ question }) {
  const [answer, setAnswer] = useState(null);
  const [attempt, setAttempt] = useState(0);
  return <>
    <QuestionRenderer key={attempt} question={question} selected={answer} locked={answer !== null}
      onSelect={next => { setAnswer(next); return true; }} />
    {answer !== null && <button type="button" className={`mt-4 ${actionClass}`}
      onClick={() => { setAnswer(null); setAttempt(value => value + 1); }}>Thử lại bản xem trước</button>}
  </>;
}

export default function QuestionPreview({ question }) {
  const preview = publicQuestion(question);
  return (
    <section aria-label="Xem trước câu hỏi" className={`${panelClass} [overflow-wrap:anywhere] [&_*]:motion-reduce:transition-none [&_*]:motion-reduce:animate-none`}>
      <h2 className="mb-3 font-display text-lg font-bold text-ink">Học sinh sẽ thấy</h2>
      {preview.prompt.trim() ? <PreviewPlayer key={JSON.stringify(preview)} question={preview} />
        : <p className="text-sm text-muted">Nhập nội dung câu hỏi để xem trước.</p>}
    </section>
  );
}
