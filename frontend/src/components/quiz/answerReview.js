const asList = (value) => Array.isArray(value) ? value : [];

// Use the server's saved verdict, including accepted fill-blank alternatives.
export function countReviewedCorrect(questions) {
  return asList(questions).filter(question => question.review?.isCorrect === true).length;
}

export function describeAnswer(question, answer) {
  if (answer === null || answer === undefined) return "Chưa trả lời";
  const payload = question.payload ?? {};
  switch (question.type) {
    case "MULTIPLE_CHOICE":
      return asList(payload.options)[answer] ?? "Không xác định";
    case "FILL_BLANK":
      return String(answer);
    case "MATCHING":
      return asList(payload.left).map((left, i) => `${left} → ${asList(payload.right)[asList(answer)[i]] ?? "—"}`).join("; ");
    case "CLOZE":
      return asList(answer).map((index, i) => `Ô ${i + 1}: ${asList(payload.bank)[index] ?? "—"}`).join("; ");
    case "TRUE_FALSE_NOT_GIVEN":
      return { TRUE: "Đúng (TRUE)", FALSE: "Sai (FALSE)", NOT_GIVEN: "Không đề cập (NOT GIVEN)" }[answer] ?? "Không xác định";
    default:
      return "Không xác định";
  }
}
