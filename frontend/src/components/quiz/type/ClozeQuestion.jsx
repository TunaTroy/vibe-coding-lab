import { useRef, useState } from "react";
import Button from "../../ui/Button";
import { validMatchingPicks } from "../../../services/matchingDrafts";

function shuffleIndices(length) {
  const indices = Array.from({ length }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices;
}

// Values always index the authoritative saved bank. Boss retains its parent-owned
// draft/confirmation lifecycle and only shuffles the display order locally.
export default function ClozeQuestion({ question, selected, locked, onSelect, draftMode = false, clozeInteraction = null }) {
  const segments = question.payload?.segments ?? [];
  const bank = question.payload?.bank ?? [];
  const numBlanks = Math.max(0, segments.length - 1);
  const valid = picks => validMatchingPicks(picks, numBlanks, bank.length);
  const [state, setState] = useState(() => ({
    choices: valid(selected) ? [...selected] : valid(clozeInteraction?.initialDraft) ? [...clozeInteraction.initialDraft] : Array(numBlanks).fill(null),
    held: null,
    message: "",
  }));
  const current = useRef(state);
  const confirming = useRef(false);
  const [pending, setPending] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [displayOrder] = useState(() => draftMode ? shuffleIndices(bank.length) : Array.from({ length: bank.length }, (_, i) => i));
  const blocked = locked || pending;
  const update = next => { current.current = next; setState(next); };
  const change = (choices, message) => {
    update({ choices, held: null, message });
    setSaveFailed(false);
    if (draftMode) onSelect([...choices]);
    else clozeInteraction?.onDraftChange?.([...choices]);
  };
  const tapWord = index => {
    const previous = current.current;
    if (blocked || confirming.current || previous.choices.includes(index)) return;
    if (previous.held?.kind === "blank") {
      const choices = [...previous.choices];
      choices[previous.held.index] = index;
      change(choices, `Đã điền ô ${previous.held.index + 1}: ${bank[index]}.`);
    } else {
      const cancelling = previous.held?.kind === "word" && previous.held.index === index;
      update({ ...previous, held: cancelling ? null : { kind: "word", index }, message: cancelling ? `Đã bỏ chọn thẻ ${bank[index]}.` : `Đang chọn thẻ ${bank[index]}. Chọn ô cần điền.` });
    }
  };
  const tapBlank = index => {
    const previous = current.current;
    if (blocked || confirming.current) return;
    if (previous.held?.kind === "word") {
      // Recheck current ownership to make repeated/rapid events harmless.
      if (previous.choices.includes(previous.held.index)) return;
      const choices = [...previous.choices]; choices[index] = previous.held.index;
      change(choices, `Đã điền ô ${index + 1}: ${bank[previous.held.index]}.`);
    } else if (previous.choices[index] !== null) {
      const choices = [...previous.choices]; choices[index] = null;
      change(choices, `Đã xóa ô ${index + 1}. Thẻ đã trở lại ngân hàng từ.`);
    } else {
      update({ ...previous, held: { kind: "blank", index }, message: `Đang chọn ô ${index + 1}. Chọn thẻ phù hợp.` });
    }
  };
  const complete = numBlanks > 0 && valid(state.choices) && state.choices.every(n => n !== null);
  const confirm = async () => {
    if (blocked || confirming.current || !complete) return;
    confirming.current = true; setPending(true); setSaveFailed(false);
    try {
      const saved = await onSelect([...current.current.choices]);
      if (saved === false) setSaveFailed(true);
    } catch {
      setSaveFailed(true);
    } finally { confirming.current = false; setPending(false); }
  };
  return (
    <div className="anim-rise">
      <h2 className="font-display text-xl sm:text-2xl font-bold text-cream leading-snug">{question.prompt}</h2>
      <p className="mt-3 text-sm text-cream/80">Chọn thẻ rồi chọn ô cần điền, hoặc chọn ô trước. Chạm ô đã điền để xóa; chọn thẻ khác rồi chạm ô để đổi.</p>
      {!draftMode && <p className="mt-3 rounded-xl border border-gold/30 bg-gold/10 p-3 text-sm text-cream">Mỗi đoạn tính là 1 câu. Em cần điền đúng tất cả các ô để được tính đúng. Chốt đáp án để lưu; nộp bài mới chấm điểm.</p>}

      <p className="mt-5 text-lg sm:text-xl leading-loose font-medium text-cream">
        {segments.map((segment, i) => <span key={i}>{segment}{i < numBlanks && <button
          type="button" key={`blank-${i}`} data-cloze-blank={i} disabled={blocked}
          onClick={event => { if (event.detail < 2) tapBlank(i); }}
          aria-label={`Chỗ trống số ${i + 1}: ${state.choices[i] === null ? "chưa điền" : bank[state.choices[i]]}`}
          aria-pressed={!blocked && state.held?.kind === "blank" && state.held.index === i}
          className={`mx-1 inline-block min-h-11 min-w-[96px] max-w-full break-words rounded-lg border-2 px-3 py-1 text-center font-bold align-middle transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-bright ${state.held?.kind === "blank" && state.held.index === i ? "border-gold-bright bg-gold/25 text-gold-bright" : state.choices[i] !== null ? "border-gold-bright bg-gold/15 text-gold-bright" : "border-gold/30 bg-pitch/60 text-cream/60 hover:border-gold/70"}`}>
          {state.choices[i] === null ? "…" : bank[state.choices[i]]}
        </button>}</span>)}
      </p>

      <div className="mt-6">
        <p className="font-mono text-xs uppercase tracking-wide text-gold-deep mb-3">Ngân hàng từ · mỗi thẻ dùng một lần</p>
        <div className="flex flex-wrap gap-2.5">
          {displayOrder.map(index => {
            const used = state.choices.includes(index);
            const held = state.held?.kind === "word" && state.held.index === index;
            return <button key={index} type="button" data-cloze-token={index} disabled={blocked || used}
              onClick={event => { if (event.detail < 2) tapWord(index); }} aria-pressed={held && !blocked}
              aria-label={`${bank[index]}${used ? `, đang ở ô ${state.choices.indexOf(index) + 1}` : ""}`}
              className={`min-h-11 min-w-11 max-w-full break-words rounded-xl border-2 px-4 py-2 font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-bright ${used ? "border-gold/20 bg-pitch/30 text-cream/50 line-through cursor-not-allowed" : held ? "border-gold-bright bg-gold/25 text-gold-bright" : "border-gold/25 bg-pitch/50 text-cream hover:border-gold-bright hover:bg-gold/15"}`}>
              {bank[index]}
            </button>;
          })}
        </div>
      </div>
      <div className="mt-5 space-y-3">
        <p role="status" aria-live="polite" className="text-sm text-cream">
          {pending ? "Đang lưu đáp án..." : locked ? "Đã chốt đáp án." : `${state.message} ${state.choices.filter(n => n !== null).length}/${numBlanks} ô đã điền.${complete ? " Sẵn sàng. Em vẫn có thể sửa trước khi chốt." : ""}`}
        </p>
        {!draftMode && <>
          {clozeInteraction?.storageWarning && <p role="alert" className="text-sm text-[#ff9d92]">Không thể lưu nháp trên trình duyệt này. Đừng đóng trang trước khi chốt đáp án.</p>}
          {saveFailed && !locked && <p role="alert" className="text-sm text-[#ff9d92]">Chưa lưu được đáp án. Các lựa chọn vẫn được giữ. Em có thể thử lưu lại.</p>}
          {(!locked || pending) && <Button type="button" className="min-h-11 min-w-11" onClick={confirm} disabled={!complete || blocked}>{pending ? "Đang lưu..." : saveFailed ? "Thử lưu lại" : "Chốt đáp án"}</Button>}
          {locked && !pending && <p className="text-sm text-cream/80">Bài sẽ được chấm khi em nộp bài.</p>}
        </>}
      </div>
    </div>
  );
}
