import { useRef, useState } from "react";
import Button from "../../ui/Button";
import { validMatchingPicks } from "../../../services/matchingDrafts";

// Normal Level 3 opts into confirmation/unique choices. Legacy/Boss callers
// retain their many-to-one contract and existing draft notifications.
export default function MatchingQuestion({ question, selected, locked, onSelect, draftMode = false, matchingInteraction = null }) {
  const left = question.payload?.left ?? [];
  const right = question.payload?.right ?? [];
  const deliberate = Boolean(matchingInteraction);
  const initial = Array.isArray(selected) ? [...selected]
    : validMatchingPicks(matchingInteraction?.initialDraft, left.length, right.length) ? [...matchingInteraction.initialDraft] : Array(left.length).fill(null);
  const [state, setState] = useState(() => ({ picks: initial, active: initial.includes(null) ? initial.indexOf(null) : null, message: "" }));
  const current = useRef(state);
  const confirming = useRef(false);
  const [pending, setPending] = useState(false);
  const blocked = locked || pending;
  const update = next => { current.current = next; setState(next); };
  const publishDraft = next => {
    update(next);
    if (deliberate) matchingInteraction.onDraftChange?.([...next.picks]);
    else if (draftMode || next.picks.every(n => n !== null)) onSelect([...next.picks]);
  };
  const chooseLeft = i => { if (!blocked && !confirming.current) update({ ...current.current, active: i, message: "" }); };
  const chooseRight = index => {
    const previous = current.current;
    if (blocked || confirming.current || previous.active === null) return;
    const picks = [...previous.picks];
    const oldOwner = deliberate ? picks.findIndex((n, i) => n === index && i !== previous.active) : -1;
    if (oldOwner >= 0) picks[oldOwner] = null;
    picks[previous.active] = index;
    publishDraft({ picks, active: picks.includes(null) ? picks.indexOf(null) : null,
      message: oldOwner >= 0 ? `Đã chuyển đáp án từ câu ${oldOwner + 1} sang câu ${previous.active + 1}. Hãy ghép lại câu ${oldOwner + 1}.` : `Đã ghép câu ${previous.active + 1}.` });
  };
  const clear = i => {
    if (blocked || confirming.current) return;
    const picks = [...current.current.picks]; picks[i] = null;
    publishDraft({ picks, active: i, message: `Đã xóa ghép câu ${i + 1}.` });
  };
  const complete = state.picks.every(n => n !== null) && validMatchingPicks(state.picks, left.length, right.length, deliberate);
  const confirm = async () => {
    if (blocked || confirming.current || !complete) return;
    confirming.current = true; setPending(true);
    try { await onSelect([...current.current.picks]); }
    finally { confirming.current = false; setPending(false); }
  };
  return (
    <div className="quiz-question">
      <h2 className="quiz-prompt">{question.prompt}</h2>
      <p className="quiz-instructions">
        {deliberate ? "Chọn đáp án phù hợp cho từng câu. Mỗi đáp án chỉ dùng một lần. Chọn lại câu để đổi, hoặc bấm Xóa để ghép lại." : "Chọn một câu rồi chọn đáp án phù hợp để nối. Chọn lại cặp đã nối để đổi."}
      </p>
      {deliberate && <p className="quiz-rule">Mỗi bộ có 4 cặp. Em cần ghép đúng cả 4 cặp để được tính đúng 1 câu.</p>}
      <div className="quiz-matching">
        <div className="space-y-3">
          <p className="font-sans text-sm text-selected">Câu cần ghép</p>
          {left.map((text, i) => (
            <div key={i} className="space-y-1">
              <button type="button" disabled={blocked} aria-label={`Chọn câu ${i + 1}: ${text}`} aria-pressed={state.active === i && !blocked}
                onClick={() => chooseLeft(i)} data-matching-left={i}
                className={`min-h-11 w-full rounded-xl border px-4 py-3 text-left font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus  ${state.active === i && !blocked ? "border-line bg-selected-soft text-selected" : state.picks[i] !== null ? "border-line bg-selected-soft text-ink" : "border-line bg-surface-muted text-ink"}`}>
                <span className="block break-words">{text}</span>
                <span className="mt-2 block break-words font-sans text-sm text-selected">{state.picks[i] !== null ? `Đã ghép: ${right[state.picks[i]]}` : state.active === i ? "Đang chọn · chọn đáp án" : "Chưa ghép"}</span>
              </button>
              {deliberate && state.picks[i] !== null && !locked && <button type="button" disabled={pending} onClick={() => clear(i)} aria-label={`Xóa ghép câu ${i + 1}`} className="min-h-11 min-w-11 rounded-lg px-3 text-sm text-ink underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus">Xóa</button>}
            </div>
          ))}
        </div>
        <div className="space-y-3">
          <p className="font-sans text-sm text-selected">Lựa chọn ghép</p>
          {deliberate && !blocked && state.active !== null && <p className="rounded-xl border border-line bg-selected-soft p-3 text-sm text-ink" aria-live="polite">Đang ghép câu {state.active + 1}: {left[state.active]}</p>}
          <div className="flex flex-col gap-3">
            {right.map((text, i) => {
              const owner = state.picks.indexOf(i);
              return <button key={i} type="button" disabled={blocked || state.active === null} onClick={event => { if (!deliberate || event.detail < 2) chooseRight(i); }} data-matching-right={i}
                aria-label={`Ghép đáp án: ${text}${deliberate && owner >= 0 ? ` (đang ở câu ${owner + 1})` : ""}`}
                className="min-h-11 rounded-xl border border-line bg-surface-muted px-4 py-3 text-center font-bold text-ink hover:border-line focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                <span className="block break-words">{text}</span>
                {deliberate && owner >= 0 && <span className="mt-1 block text-sm font-normal text-selected">Đang ở câu {owner + 1}{!blocked && state.active !== null && owner !== state.active ? " · chọn để chuyển" : ""}</span>}
              </button>;
            })}
          </div>
        </div>
      </div>
      {deliberate && <div className="mt-5 space-y-3">
        <p role="status" aria-live="polite" className="quiz-status text-sm text-ink">{state.message} {state.picks.filter(n => n !== null).length}/4 cặp đã ghép.{complete && !locked ? " Em có thể sửa trước khi chốt." : ""}</p>
        {matchingInteraction.storageWarning && <p role="alert" className="text-sm text-error">Không thể lưu nháp trên trình duyệt này. Đừng đóng trang trước khi chốt đáp án.</p>}
        {!locked && <Button type="button" className="min-h-11" disabled={!complete || pending} onClick={confirm}>{pending ? "Đang lưu..." : "Chốt đáp án"}</Button>}
        {locked && <p className="quiz-status text-sm text-ink">Đáp án đang khóa. Bài sẽ được chấm khi em nộp bài.</p>}
      </div>}
    </div>
  );
}
