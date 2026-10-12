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
          <li key={i} className={`flex items-start gap-3 rounded-xl border-2 px-4 py-3.5 ${right ? "border-emerald-400/70 bg-emerald-400/10" : chosen ? "border-crimson/70 bg-crimson/10" : "border-gold/20 bg-pitch/50"}`}>
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-sm font-bold ${right ? "bg-emerald-400 text-pitch" : chosen ? "bg-crimson text-cream" : "bg-gold/15 text-gold"}`}>{LETTERS[i] ?? i + 1}</span>
            <span className="min-w-0 flex-1 break-words font-semibold text-cream">{choice}</span>
            <span className="flex shrink-0 flex-col gap-1 text-right font-mono text-[10px] font-bold uppercase tracking-wide">
              {chosen && <span className={right ? "text-emerald-300" : "text-[#ff9d92]"}>Bạn chọn</span>}
              {right && <span className="text-emerald-300">Đáp án đúng</span>}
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
      return <p className="mt-5 rounded-xl border border-gold/25 bg-pitch/50 px-4 py-3 text-lg text-cream">{p.sentence || question.prompt}</p>;
    case "MATCHING":
      return (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-gold/25 bg-pitch/50 p-4"><h3 className="font-mono text-xs uppercase tracking-widest text-gold">Câu cần ghép</h3><ol className="mt-3 space-y-2 text-cream">{(p.left ?? []).map((item, i) => <li key={i}>{i + 1}. {item}</li>)}</ol></div>
          <div className="rounded-xl border border-gold/25 bg-pitch/50 p-4"><h3 className="font-mono text-xs uppercase tracking-widest text-gold">Lựa chọn ghép</h3><ol className="mt-3 space-y-2 text-cream">{(p.right ?? []).map((item, i) => <li key={i}>{i + 1}. {item}</li>)}</ol></div>
        </div>
      );
    case "CLOZE":
      return (
        <div className="mt-5 space-y-4">
          <p className="rounded-xl border border-gold/25 bg-pitch/50 px-4 py-3 text-lg leading-loose text-cream">{(p.segments ?? []).map((segment, i, all) => <span key={i}>{segment}{i < all.length - 1 && <span className="mx-1 rounded border-b-2 border-gold px-2 font-mono text-gold-bright">{i + 1}</span>}</span>)}</p>
          <div><h3 className="font-mono text-xs uppercase tracking-widest text-gold">Ngân hàng từ</h3><div className="mt-2 flex flex-wrap gap-2">{(p.bank ?? []).map((word, i) => <span key={i} className="rounded-lg border border-gold/25 bg-gold/10 px-3 py-1.5 text-sm font-semibold text-cream">{word}</span>)}</div></div>
        </div>
      );
    case "TRUE_FALSE_NOT_GIVEN":
      return (
        <div className="mt-5">
          <blockquote className="rounded-xl border border-gold/25 bg-pitch/50 px-4 py-3 text-cream">“{p.passage}”</blockquote>
          <p className="mt-3 font-semibold text-cream">Nhận định: <span className="text-gold-bright">“{p.statement}”</span></p>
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
        <span className={`rounded-full px-3 py-1 font-mono text-xs font-bold uppercase tracking-wide ${review.isCorrect ? "bg-emerald-400/15 text-emerald-300" : "bg-crimson/20 text-[#ff9d92]"}`} role="status">
          {review.isCorrect ? "✓ Chính xác" : "✕ Chưa chính xác"}
        </span>
        <span className="font-mono text-xs uppercase tracking-wider text-cream/50">Câu {question.position}</span>
      </div>
      <h2 className="mt-4 font-display text-xl font-bold leading-snug text-cream sm:text-2xl">{question.prompt}</h2>
      <QuestionMaterial question={question} />
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className={`rounded-xl border p-4 ${review.isCorrect ? "border-emerald-400/35 bg-emerald-400/5" : "border-crimson/40 bg-crimson/10"}`}>
          <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-cream/60">Câu trả lời của em</h3>
          <p className="mt-2 break-words font-semibold text-cream">{describeAnswer(question, question.answer)}</p>
        </div>
        <div className="rounded-xl border border-emerald-400/35 bg-emerald-400/5 p-4">
          <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-300">Đáp án đúng</h3>
          <p className="mt-2 break-words font-semibold text-cream">{describeAnswer(question, review.correctAnswer)}</p>
          {question.type === "FILL_BLANK" && Array.isArray(review.acceptedAnswers) && review.acceptedAnswers.length > 1 && (
            <p className="mt-2 text-sm text-cream/80">Các cách viết được chấp nhận: {review.acceptedAnswers.join(" / ")}</p>
          )}
        </div>
      </div>
      <section className="mt-4 rounded-xl border border-gold/35 bg-gold/10 p-4" aria-label="Giải thích ngữ pháp">
        <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-gold-bright">Vì sao?</h3>
        <p className="mt-2 whitespace-pre-line leading-relaxed text-cream">{explanation}</p>
      </section>
    </div>
  );
}
