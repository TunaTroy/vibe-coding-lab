import { QuestionField, actionClass } from "./teacherUi";
import { verdictLabels } from "./questionFormModel";

const replaceAt = (items, index, value) => items.map((item, i) => i === index ? value : item);

function TextRows({ title, values, field, errors, label, maxLength, onChange, limits, multiline }) {
  return (
    <fieldset className="min-w-0 space-y-3 rounded-xl border border-line bg-surface-muted p-3">
      <legend className="px-1 text-sm font-bold text-ink">{title}</legend>
      {values.map((value, i) => (
        <QuestionField key={i} label={label(i)} as={multiline ? "textarea" : "input"} rows={multiline ? 2 : undefined}
          value={value} maxLength={maxLength} error={errors[`${field}.${i}`]}
          onChange={event => onChange(replaceAt(values, i, event.target.value))} />
      ))}
      {errors[field] && <p role="alert" className="text-sm text-error">{errors[field]}</p>}
      {limits && <div className="flex flex-wrap gap-2">
        <button type="button" className={actionClass} disabled={values.length >= limits.max}
          onClick={() => onChange([...values, ""])}>{limits.add}</button>
        <button type="button" className={actionClass} disabled={values.length <= limits.min}
          onClick={() => onChange(values.slice(0, -1))}>{limits.remove}</button>
      </div>}
    </fieldset>
  );
}

function AnswerSelect({ label, options, value, onChange, error }) {
  return (
    <QuestionField label={label} as="select" value={value} error={error}
      onChange={event => onChange(event.target.value === "" ? "" : Number(event.target.value))}>
      <option value="">Chọn đáp án</option>
      {options.map((option, i) => <option key={i} value={i}>{i + 1}. {option || "Chưa nhập"}</option>)}
    </QuestionField>
  );
}

export default function QuestionTypeFields({ question, errors, onChange }) {
  const { type, payload, correctAnswer } = question;
  const updatePayload = (key, value) => onChange({ ...question, payload: { ...payload, [key]: value } });
  const updateAnswer = value => onChange({ ...question, correctAnswer: value });
  const textRows = (key, props) => <TextRows {...props} values={payload[key]} field={`payload.${key}`}
    errors={errors} onChange={values => updatePayload(key, values)} />;

  switch (type) {
    case "MULTIPLE_CHOICE":
      return <>
        {textRows("options", { title: "Lựa chọn", label: i => `Lựa chọn ${i + 1}`, maxLength: 400 })}
        <AnswerSelect label="Đáp án đúng" options={payload.options} value={correctAnswer}
          error={errors.correctAnswer} onChange={updateAnswer} />
      </>;
    case "FILL_BLANK":
      return <>
        <QuestionField label="Câu có chỗ trống" hint="Dùng ___ để đánh dấu đúng một chỗ trống." value={payload.sentence}
          maxLength={500} error={errors["payload.sentence"]} onChange={event => updatePayload("sentence", event.target.value)} />
        <QuestionField label="Đáp án chính" value={correctAnswer} maxLength={200} error={errors.correctAnswer}
          onChange={event => updateAnswer(event.target.value)} />
        {textRows("acceptedAnswers", { title: "Các đáp án chấp nhận", label: i => `Đáp án chấp nhận ${i + 1}`, maxLength: 200,
          limits: { min: 1, max: 8, add: "Thêm đáp án", remove: "Bỏ đáp án cuối" } })}
      </>;
    case "MATCHING":
      return <>
        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          {textRows("left", { title: "Cột trái", label: i => `Mục trái ${i + 1}`, maxLength: 400 })}
          {textRows("right", { title: "Cột phải", label: i => `Mục phải ${i + 1}`, maxLength: 400 })}
        </div>
        {correctAnswer.map((index, i) => <AnswerSelect key={i} label={`Ghép mục trái ${i + 1} với`}
          options={payload.right} value={index} error={errors[`correctAnswer.${i}`]}
          onChange={value => updateAnswer(replaceAt(correctAnswer, i, value))} />)}
        {errors.correctAnswer && <p role="alert" className="text-sm text-error">{errors.correctAnswer}</p>}
      </>;
    case "CLOZE":
      return <>
        <TextRows title="Các đoạn văn" field="payload.segments" values={payload.segments} errors={errors} multiline maxLength={1000}
          label={i => i === 0 ? "Đoạn trước ô trống đầu" : `Đoạn sau ô trống ${i}`}
          limits={{ min: 2, max: 9, add: "Thêm ô trống", remove: "Bỏ ô trống cuối" }}
          onChange={segments => onChange({ ...question, payload: { ...payload, segments },
            correctAnswer: Array.from({ length: segments.length - 1 }, (_, i) => correctAnswer[i] ?? "") })} />
        <TextRows title="Ngân hàng từ" field="payload.bank" values={payload.bank} errors={errors} maxLength={200}
          label={i => `Thẻ từ ${i + 1}`} limits={{ min: 2, max: 16, add: "Thêm thẻ", remove: "Bỏ thẻ cuối" }}
          onChange={bank => onChange({ ...question, payload: { ...payload, bank },
            correctAnswer: correctAnswer.map(index => index >= bank.length ? "" : index) })} />
        {correctAnswer.map((index, i) => <AnswerSelect key={i} label={`Đáp án ô trống ${i + 1}`}
          options={payload.bank} value={index} error={errors[`correctAnswer.${i}`]}
          onChange={value => updateAnswer(replaceAt(correctAnswer, i, value))} />)}
        {errors.correctAnswer && <p role="alert" className="text-sm text-error">{errors.correctAnswer}</p>}
      </>;
    case "TRUE_FALSE_NOT_GIVEN":
      return <>
        <QuestionField label="Đoạn đọc" as="textarea" rows={5} value={payload.passage} maxLength={4000}
          error={errors["payload.passage"]} onChange={event => updatePayload("passage", event.target.value)} />
        <QuestionField label="Nhận định" value={payload.statement} maxLength={500}
          error={errors["payload.statement"]} onChange={event => updatePayload("statement", event.target.value)} />
        <QuestionField label="Kết luận đúng" as="select" value={correctAnswer} error={errors.correctAnswer}
          onChange={event => updateAnswer(event.target.value)}>
          <option value="">Chọn kết luận</option>
          {Object.entries(verdictLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </QuestionField>
      </>;
    default: return null;
  }
}
