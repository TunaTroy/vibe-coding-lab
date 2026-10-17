import { useRef, useState } from "react";
import Button from "../../ui/Button";

/* ============================================================
   TRUE_FALSE_NOT_GIVEN — payload: { passage: string, statement: string }
   answer gửi lên: string — "TRUE" | "FALSE" | "NOT_GIVEN"
   (đúng 3 giá trị này, khớp correctAnswer trong DB).
   ============================================================ */

const OPTIONS = [
  { value: "TRUE", label: "TRUE", sub: "Đúng" },
  { value: "FALSE", label: "FALSE", sub: "Sai" },
  { value: "NOT_GIVEN", label: "NOT GIVEN", sub: "Không đề cập" },
];

export default function TrueFalseNotGivenQuestion({ question, selected, locked, onSelect, feedback = null, draftMode = false, trueFalseInteraction = null }) {
  const passage = question.payload?.passage ?? "";
  const statement = question.payload?.statement ?? "";
  const valid = value => OPTIONS.some(option => option.value === value);
  const [choice, setChoice] = useState(() => valid(selected) ? selected : valid(trueFalseInteraction?.initialDraft) ? trueFalseInteraction.initialDraft : null);
  const current = useRef(choice);
  const confirming = useRef(false);
  const [pending, setPending] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const displayed = draftMode || (locked && valid(selected)) ? selected : choice;
  const blocked = locked || pending;
  const choose = value => {
    if (blocked || confirming.current) return;
    if (draftMode) { onSelect(value); return; }
    current.current = value; setChoice(value); setSaveFailed(false);
    trueFalseInteraction?.onDraftChange?.(value);
  };
  const confirm = async () => {
    if (blocked || confirming.current || !valid(current.current)) return;
    confirming.current = true; setPending(true); setSaveFailed(false);
    try { if (await onSelect(current.current) === false) setSaveFailed(true); }
    catch { setSaveFailed(true); }
    finally { confirming.current = false; setPending(false); }
  };

  return (
    <div className="anim-rise">
      <h2 className="font-display text-xl sm:text-2xl font-bold text-cream leading-snug">
        {question.prompt}
      </h2>
      {!draftMode && <div className="mt-3 rounded-xl border border-gold/30 bg-gold/10 p-3 text-sm text-cream">
        <p>TRUE: bài xác nhận nhận định. FALSE: bài nêu thông tin trái với nhận định. NOT GIVEN: bài chưa đủ thông tin để xác nhận hoặc phủ nhận.</p>
        <p className="mt-2">Chỉ dùng thông tin trong bài. Mỗi nhận định tính 1 câu; chọn đúng nhãn mới được điểm. Em có thể đổi lựa chọn trước khi chốt. Chốt để lưu; nộp đủ 10 câu mới chấm điểm và xét thưởng.</p>
      </div>}

      <blockquote className="mt-5 rounded-xl border-2 border-gold/20 bg-pitch/40 px-5 py-4 text-base sm:text-lg leading-relaxed text-cream/90 italic">
        “{passage}”
      </blockquote>

      <p className="mt-4 text-base sm:text-lg font-semibold text-cream">
        Nhận định: <span className="text-gold-bright">“{statement}”</span>
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {OPTIONS.map((opt) => {
          const isSelected = displayed === opt.value;
          const answerResult = feedback && opt.value === feedback.correctAnswer ? "correct" : feedback && isSelected && !feedback.isCorrect ? "incorrect" : null;
          const stateClass = isSelected
            ? "border-gold-bright bg-gold/20 text-gold-bright shadow-[0_0_18px_rgba(255,215,0,0.2)]"
            : "border-gold/25 bg-pitch/50 text-cream hover:border-gold/70 hover:bg-gold/10 hover:-translate-y-0.5";

          return (
            <button
              key={opt.value}
              type="button"
              disabled={blocked}
              aria-pressed={isSelected}
              data-true-false-option={opt.value}
              data-selected={isSelected}
              data-answer-result={answerResult || undefined}
              onClick={() => choose(opt.value)}
              className={`min-h-11 min-w-11 rounded-xl border-2 px-4 py-3.5 text-center font-bold transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-bright ${stateClass}`}
            >
              <span className="block font-mono text-sm tracking-wider">{opt.label}</span>
              <span className="block text-xs font-medium opacity-70">{opt.sub}</span>
              {answerResult && <span className="answer-verdict" aria-label={answerResult === "correct" ? "Đáp án đúng" : "Đáp án chưa đúng"}>{answerResult === "correct" ? "✓" : "×"}</span>}
            </button>
          );
        })}
      </div>
      {!draftMode && <div className="mt-5 space-y-3">
        <p role="status" aria-live="polite" className="text-sm text-cream">{pending ? "Đang lưu đáp án..." : locked ? "Đã chốt đáp án. Bài sẽ được chấm khi em nộp bài." : valid(choice) ? "Đã chọn nháp. Em vẫn có thể đổi trước khi chốt." : "Chọn một nhãn cho nhận định."}</p>
        {trueFalseInteraction?.storageWarning && <p role="alert" className="text-sm text-[#ff9d92]">Không thể lưu nháp trên trình duyệt này. Đừng đóng trang trước khi chốt đáp án.</p>}
        {saveFailed && !locked && <p role="alert" className="text-sm text-[#ff9d92]">Chưa lưu được đáp án. Lựa chọn vẫn được giữ. Em có thể thử lưu lại.</p>}
        {(!locked || pending) && <div className="flex flex-wrap gap-3">
          <Button type="button" className="min-h-11 min-w-11" disabled={blocked || !valid(choice)} onClick={confirm}>{pending ? "Đang lưu..." : saveFailed ? "Thử lưu lại" : "Chốt đáp án"}</Button>
          <Button type="button" variant="ghost" className="min-h-11 min-w-11" disabled={blocked || !valid(choice)} onClick={() => choose(null)}>Bỏ lựa chọn</Button>
        </div>}
      </div>}
    </div>
  );
}
