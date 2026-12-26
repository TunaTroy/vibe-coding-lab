export const questionTypes = {
  MULTIPLE_CHOICE: "Trắc nghiệm",
  FILL_BLANK: "Điền chỗ trống",
  MATCHING: "Nối cặp",
  CLOZE: "Điền đoạn văn",
  TRUE_FALSE_NOT_GIVEN: "Đúng / Sai / Không đề cập",
};

export const levelQuestionTypes = [
  null, "MULTIPLE_CHOICE", "FILL_BLANK", "MATCHING", "CLOZE", "TRUE_FALSE_NOT_GIVEN",
];

export const difficultyLabels = { EASY: "Dễ", MEDIUM: "Trung bình", HARD: "Khó" };
export const verdictLabels = { TRUE: "Đúng", FALSE: "Sai", NOT_GIVEN: "Không đề cập" };

const fourEmpty = () => Array.from({ length: 4 }, () => "");

export function emptyQuestion(type) {
  const question = { type, prompt: "", difficulty: "EASY", payload: { explanation: "" }, correctAnswer: "" };
  switch (type) {
    case "MULTIPLE_CHOICE": question.payload.options = fourEmpty(); break;
    case "FILL_BLANK": Object.assign(question.payload, { sentence: "", acceptedAnswers: [""] }); break;
    case "MATCHING":
      Object.assign(question.payload, { left: fourEmpty(), right: fourEmpty() });
      question.correctAnswer = fourEmpty();
      break;
    case "CLOZE":
      Object.assign(question.payload, { segments: ["", ""], bank: ["", ""] });
      question.correctAnswer = [""];
      break;
    case "TRUE_FALSE_NOT_GIVEN": Object.assign(question.payload, { passage: "", statement: "" }); break;
  }
  return question;
}

// This allowlist mirrors the student serializer. Grading keys and editorial data never enter the renderer.
export function publicQuestion(question) {
  const { type, prompt } = question;
  const payload = question.payload;
  const publicFields = {
    MULTIPLE_CHOICE: ["options"],
    FILL_BLANK: ["sentence"],
    MATCHING: ["left", "right"],
    CLOZE: ["segments", "bank"],
    TRUE_FALSE_NOT_GIVEN: ["passage", "statement"],
  };
  return {
    id: "teacher-question-preview", type, prompt,
    payload: Object.fromEntries((publicFields[type] ?? []).map(field => [field, payload[field]])),
  };
}

export function questionFromRecord(record) {
  const visible = publicQuestion(record);
  const payload = { ...visible.payload, explanation: record.payload.explanation };
  if (record.type === "FILL_BLANK") payload.acceptedAnswers = record.payload.acceptedAnswers;
  return {
    type: visible.type, prompt: visible.prompt, difficulty: record.difficulty,
    payload,
    correctAnswer: record.correctAnswer,
  };
}

function normalize(value) {
  return value.normalize("NFC").replace(/[\u2018\u2019\u02bc\uff07]/g, "'").trim().replace(/\s+/g, " ").toLowerCase();
}

export function validateQuestion(input) {
  const question = questionFromRecord(input);
  const errors = {};
  const text = (value, field, max, allowEmpty = false) => {
    const result = allowEmpty ? value : value.trim();
    if (!allowEmpty && !result) errors[field] = "Vui lòng nhập nội dung.";
    else if (result.length > max) errors[field] = `Tối đa ${max} ký tự.`;
    return result;
  };
  const list = (values, field, { min, max, length, blanks = false }) => {
    if (values.length < min || values.length > max) errors[field] = `Cần từ ${min} đến ${max} mục.`;
    const cleaned = values.map((value, i) => text(value, `${field}.${i}`, length, blanks));
    if (!blanks && new Set(cleaned.map(normalize)).size !== cleaned.length) errors[field] = "Các mục phải khác nhau.";
    return cleaned;
  };
  const checkIndex = (answer, size, field) => {
    if (!Number.isInteger(answer) || answer < 0 || answer >= size) errors[field] = "Chọn đáp án hợp lệ.";
  };

  question.prompt = text(question.prompt, "prompt", 500);
  question.payload.explanation = text(question.payload.explanation, "payload.explanation", 2000);
  if (!Object.hasOwn(difficultyLabels, question.difficulty)) errors.difficulty = "Chọn độ khó hợp lệ.";
  const { payload, correctAnswer } = question;

  switch (question.type) {
    case "MULTIPLE_CHOICE":
      payload.options = list(payload.options, "payload.options", { min: 4, max: 4, length: 400 });
      checkIndex(correctAnswer, payload.options.length, "correctAnswer");
      break;
    case "FILL_BLANK": {
      payload.sentence = text(payload.sentence, "payload.sentence", 500);
      if ((payload.sentence.match(/_+/g) ?? []).join() !== "___") {
        errors["payload.sentence"] = "Câu phải có đúng một chỗ trống viết bằng ba dấu gạch dưới (___).";
      }
      payload.acceptedAnswers = list(payload.acceptedAnswers, "payload.acceptedAnswers", { min: 1, max: 8, length: 200 });
      question.correctAnswer = text(correctAnswer, "correctAnswer", 200);
      if (!payload.acceptedAnswers.some(answer => normalize(answer) === normalize(question.correctAnswer))) {
        errors.correctAnswer = "Đáp án chính phải có trong danh sách được chấp nhận.";
      }
      break;
    }
    case "MATCHING":
      payload.left = list(payload.left, "payload.left", { min: 4, max: 4, length: 400 });
      payload.right = list(payload.right, "payload.right", { min: 4, max: 4, length: 400 });
      correctAnswer.forEach((answer, i) => checkIndex(answer, payload.right.length, `correctAnswer.${i}`));
      if (correctAnswer.length !== 4 || new Set(correctAnswer).size !== 4) errors.correctAnswer = "Mỗi mục bên phải chỉ được ghép một lần.";
      break;
    case "CLOZE":
      payload.segments = list(payload.segments, "payload.segments", { min: 2, max: 9, length: 1000, blanks: true });
      payload.bank = list(payload.bank, "payload.bank", { min: 2, max: 16, length: 200 });
      if (payload.bank.length < payload.segments.length) errors["payload.bank"] = "Cần thêm ít nhất một thẻ ngoài các đáp án.";
      correctAnswer.forEach((answer, i) => checkIndex(answer, payload.bank.length, `correctAnswer.${i}`));
      if (correctAnswer.length !== payload.segments.length - 1 || new Set(correctAnswer).size !== correctAnswer.length) {
        errors.correctAnswer = "Mỗi ô trống cần một đáp án và không được dùng lại thẻ.";
      }
      break;
    case "TRUE_FALSE_NOT_GIVEN":
      payload.passage = text(payload.passage, "payload.passage", 4000);
      payload.statement = text(payload.statement, "payload.statement", 500);
      if (!Object.hasOwn(verdictLabels, correctAnswer)) errors.correctAnswer = "Chọn kết luận cho nhận định.";
      break;
    default: errors.type = "Chọn Level để xác định dạng câu hỏi.";
  }

  return { question, errors };
}

// The ref is updated synchronously, before React can render a disabled button.
export async function runQuestionAction(busyRef, action) {
  if (busyRef.current) return;
  busyRef.current = true;
  try {
    return await action();
  } finally {
    busyRef.current = false;
  }
}
