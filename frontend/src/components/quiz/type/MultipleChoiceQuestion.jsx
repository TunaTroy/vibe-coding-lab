/* ============================================================
   MULTIPLE_CHOICE — tách nguyên vẹn từ QuestionRenderer.jsx.
   payload contract: { options: string[] }
   answer gửi lên: number — index trong payload.options
   ============================================================ */

const LETTERS = ["A", "B", "C", "D", "E"];

export default function MultipleChoiceQuestion({ question, selected, locked, onSelect, feedback = null }) {
  const options = question.payload?.options ?? [];

  return (
    <div className="quiz-question">
      <h2 className="quiz-prompt">
        {question.prompt}
      </h2>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {options.map((option, i) => {
          const isSelected = i === selected;
          const answerResult = feedback && i === feedback.correctAnswer ? "correct" : feedback && isSelected && !feedback.isCorrect ? "incorrect" : null;
          const stateClass = isSelected
            ? "quiz-option quiz-option--selected"
            : "quiz-option";

          return (
            <button
              key={i}
              type="button"
              disabled={locked}
              aria-pressed={isSelected}
              data-selected={isSelected}
              data-answer-result={answerResult || undefined}
              onClick={() => onSelect(i)}
              className={`group flex items-center gap-3.5 rounded-xl border px-4 py-3.5 text-left font-semibold transition-all duration-200 ${stateClass}`}
            >
              <span
                className={`w-8 h-8 shrink-0 rounded-lg flex items-center justify-center font-sans text-sm font-bold transition-colors
                  ${isSelected ? "bg-selected-soft text-pitch" : "bg-selected-soft text-selected group-hover:bg-selected-soft"}`}
              >
                {LETTERS[i]}
              </span>
              <span className="min-w-0 flex-1 break-words">{option}<span className="mt-1 block min-h-5 text-sm font-medium">{isSelected ? "Đã chọn" : ""}</span></span>
              {answerResult && <span className="answer-verdict" aria-label={answerResult === "correct" ? "Đáp án đúng" : "Đáp án chưa đúng"}>{answerResult === "correct" ? "✓" : "×"}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
