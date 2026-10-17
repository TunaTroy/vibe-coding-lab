import { describeAnswer } from "./answerReview";

const LETTERS = ["A", "B", "C", "D", "E"];
const VERDICTS = [
  { value: "TRUE", label: "Đúng (TRUE)" },
  { value: "FALSE", label: "Sai (FALSE)" },
  { value: "NOT_GIVEN", label: "Không đề cập (NOT GIVEN)" },
];

function ChoiceList({ choices, selected, correct }) {
  return (
    <ol className="mt-6 grid gap-3 sm:grid-cols-2" aria-label="Các lựa chọn theo thứ tự đã hiển thị khi làm bài">
      {choices.map((choice, i) => {
        const chosen = selected === i;
        const right = correct === i;
        return (
          <li key={i} className={`review-choice flex items-start gap-3 rounded-xl border px-4 py-3.5 ${right ? "border-success bg-success-soft" : chosen ? "border-error bg-error-soft" : "border-line bg-surface-muted"}`}>
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-sans text-sm font-bold ${right ? "bg-success text-white" : chosen ? "bg-error-soft text-ink" : "bg-selected-soft text-accent"}`}>{LETTERS[i] ?? i + 1}</span>
            <span className="min-w-0 flex-1 break-words font-semibold text-ink">{choice}</span>
            <span className="flex shrink-0 flex-col gap-1 text-right font-sans text-sm font-bold  ">
              {chosen && <span className={right ? "text-success" : "text-error"}>Bạn chọn</span>}
              {right && <span className="text-success">Đáp án đúng</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function QuestionMaterial({ question }) {
  const p = question.payload ?? {};
  switch (question.type) {
    case "MULTIPLE_CHOICE":
      return <ChoiceList choices={Array.isArray(p.options) ? p.options : []} selected={question.answer} correct={question.review.correctAnswer} />;
    case "FILL_BLANK":
      return <p className="mt-5 rounded-xl border border-line bg-surface-muted px-4 py-3 text-lg text-ink">{p.sentence || question.prompt}</p>;
    case "MATCHING":
      return (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface-muted p-4"><h3 className="font-sans text-sm  st text-accent">Câu cần ghép</h3><ol className="mt-3 space-y-2 text-ink">{(p.left ?? []).map((item, i) => <li key={i}>{i + 1}. {item}</li>)}</ol></div>
          <div className="rounded-xl border border-line bg-surface-muted p-4"><h3 className="font-sans text-sm  st text-accent">Lựa chọn ghép</h3><ol className="mt-3 space-y-2 text-ink">{(p.right ?? []).map((item, i) => <li key={i}>{i + 1}. {item}</li>)}</ol></div>
        </div>
      );
    case "CLOZE":
      return (
        <div className="mt-5 space-y-4">
          <p className="rounded-xl border border-line bg-surface-muted px-4 py-3 text-lg leading-loose text-ink">{(p.segments ?? []).map((segment, i, all) => <span key={i}>{segment}{i < all.length - 1 && <span className="mx-1 rounded border-b-2 border-line px-2 font-sans text-accent">{i + 1}</span>}</span>)}</p>
          <div><h3 className="font-sans text-sm  st text-accent">Ngân hàng từ</h3><div className="mt-2 flex flex-wrap gap-2">{(p.bank ?? []).map((word, i) => <span key={i} className="rounded-lg border border-line bg-selected-soft px-3 py-1.5 text-sm font-semibold text-ink">{word}</span>)}</div></div>
        </div>
      );
    case "TRUE_FALSE_NOT_GIVEN":
      return (
        <div className="mt-5">
          <blockquote className="rounded-xl border border-line bg-surface-muted px-4 py-3 text-ink">“{p.passage}”</blockquote>
          <p className="mt-3 font-semibold text-ink">Nhận định: <span className="text-accent">“{p.statement}”</span></p>
          <ChoiceList choices={VERDICTS.map(item => item.label)} selected={VERDICTS.findIndex(item => item.value === question.answer)} correct={VERDICTS.findIndex(item => item.value === question.review.correctAnswer)} />
        </div>
      );
    default:
      return null;
  }
}

export default function AnswerReviewQuestion({ question }) {
  const review = question.review;
  const explanation = review.explanation?.trim() || "Câu hỏi cũ chưa có lời giải chi tiết. Em có thể hỏi thầy cô để được giải thích thêm.";
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-3 py-1 font-sans text-sm font-bold   ${review.isCorrect ? "bg-success-soft text-success" : "bg-error-soft text-error"}`} role="status">
          {review.isCorrect ? "✓ Chính xác" : "✕ Chưa chính xác"}
        </span>
        <span className="font-sans text-sm  r text-muted">Câu {question.position}</span>
      </div>
      <h2 className="mt-4 font-display text-xl font-bold leading-snug text-ink sm:text-2xl">{question.prompt}</h2>
      <QuestionMaterial question={question} />
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className={`rounded-xl border p-4 ${review.isCorrect ? "border-success bg-success-soft" : "border-error bg-error-soft"}`}>
          <h3 className="font-sans text-sm font-bold  r text-muted">Câu trả lời của em</h3>
          <p className="mt-2 break-words font-semibold text-ink">{describeAnswer(question, question.answer)}</p>
        </div>
        <div className="rounded-xl border border-success bg-success-soft p-4">
          <h3 className="font-sans text-sm font-bold  r text-success">Đáp án đúng</h3>
          <p className="mt-2 break-words font-semibold text-ink">{describeAnswer(question, review.correctAnswer)}</p>
          {question.type === "FILL_BLANK" && Array.isArray(review.acceptedAnswers) && review.acceptedAnswers.length > 1 && (
            <p className="mt-2 text-sm text-ink">Các cách viết được chấp nhận: {review.acceptedAnswers.join(" / ")}</p>
          )}
        </div>
      </div>
      <section className="mt-4 rounded-xl border border-line bg-selected-soft p-4" aria-label="Giải thích ngữ pháp">
        <h3 className="font-sans text-sm font-bold  r text-accent">Vì sao?</h3>
        <p className="mt-2 whitespace-pre-line leading-relaxed text-ink">{explanation}</p>
      </section>
    </div>
  );
}
