// ĐỀ XUẤT — reviewable JSX excerpts, not mounted and not replacement components.
// Apply class changes at the existing nodes; keep imports, component types,
// keys, handlers, conditions, refs and DOM order. No local state is introduced.

// StudyModeCard: existing Button + existing onStart; still navigates to /tenses.
const heroAction = (
  <Button variant="danger" size="lg" onClick={onStart}
    className="dna-button dna-button--primary mt-4 w-full sm:w-auto">
    Vào học <span aria-hidden>→</span>
  </Button>
);

// LevelSelectPage: replace styling on the EXISTING LV. span; real level.order.
const levelNumber = (
  <span className="dna-folio text-dna-brand">
    <span className="text-sm font-semibold tracking-normal">Level </span>
    {level.order}
  </span>
);

// FillBlankQuestion: CLASS STRING ONLY. Do not rewrite the input or its props.
const fillClassName = 'quiz-fill dna-input w-full font-semibold';
// Keep ref={inputRef}, value={text}, disabled={locked}, onChange, onBlur,
// onKeyDown, autoComplete and id byte-for-byte. No new focusable neighbour.

// TFNG: class string only on the existing mapped button. aria-pressed,
// data-answer-result, disabled={blocked}, onClick and key={opt.value} stay.
const optionClassName = 'dna-option text-center font-bold';
// The CSS reads existing feedback attributes, never computes correctness.

// Presentation map for docs. Bind only to existing state; no new state machine.
const stateClasses = {
  selected: 'border-dna-selected bg-dna-selected-soft text-dna-selected',
  success: 'border-dna-success bg-dna-success-soft text-dna-success',
  error: 'border-dna-error bg-dna-error-soft text-dna-error',
  loading: 'border-dna-border bg-dna-subtle text-dna-secondary',
};
