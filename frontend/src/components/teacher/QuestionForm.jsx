import QuestionTypeFields from "./QuestionTypeFields";
import { difficultyLabels, questionTypes } from "./questionFormModel";
import { panelClass, QuestionField, primaryClass } from "./teacherUi";

export default function QuestionForm({ question, levelId, levels, levelLocked, onLevel, onChange, onSave, busy, blocked, errors }) {
  return (
    <form onSubmit={onSave} noValidate className={panelClass}>
      <fieldset disabled={blocked} className="min-w-0 space-y-4">
        <div className="grid min-w-0 gap-4 sm:grid-cols-2">
          <QuestionField label="Level" as="select" value={levelId} disabled={levelLocked} error={errors.levelId}
            onChange={event => onLevel(event.target.value)}>
            <option value="">Chọn Level</option>
            {levels.map(level => <option key={level.id} value={level.id}>Level {level.order} · {level.name}</option>)}
          </QuestionField>
          {question && <QuestionField label="Độ khó" as="select" value={question.difficulty} error={errors.difficulty}
            onChange={event => onChange({ ...question, difficulty: event.target.value })}>
            {Object.entries(difficultyLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </QuestionField>}
        </div>
        {question && <>
          <p className="text-sm font-semibold text-muted">Dạng câu hỏi · {questionTypes[question.type]}</p>
          <QuestionField label="Nội dung câu hỏi" as="textarea" rows={3} maxLength={500} value={question.prompt}
            error={errors.prompt} onChange={event => onChange({ ...question, prompt: event.target.value })} />
          <QuestionTypeFields question={question} errors={errors} onChange={onChange} />
          <QuestionField label="Lời giải" as="textarea" rows={3} maxLength={2000} value={question.payload.explanation}
            error={errors["payload.explanation"]}
            onChange={event => onChange({ ...question, payload: { ...question.payload, explanation: event.target.value } })} />
        </>}
        <button type="submit" className={primaryClass} disabled={!question || blocked}>{busy ? "Đang xử lý…" : "Lưu bản nháp"}</button>
      </fieldset>
    </form>
  );
}
