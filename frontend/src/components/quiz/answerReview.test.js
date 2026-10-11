import test from "node:test";
import assert from "node:assert/strict";
import { countReviewedCorrect, describeAnswer } from "./answerReview.js";

test("describes answers using the saved shuffled multiple choice order", () => {
  const question = { type: "MULTIPLE_CHOICE", payload: { options: ["goes", "go", "going", "gone"] } };
  assert.equal(describeAnswer(question, 0), "goes");
  assert.equal(describeAnswer(question, 1), "go");
});

test("describes fill, matching, cloze and true/false/not given answers", () => {
  assert.equal(describeAnswer({ type: "FILL_BLANK", payload: {} }, "goes"), "goes");
  assert.equal(describeAnswer({ type: "MATCHING", payload: { left: ["I", "She"], right: ["go", "goes"] } }, [0, 1]), "I → go; She → goes");
  assert.equal(describeAnswer({ type: "CLOZE", payload: { bank: ["go", "goes"] } }, [0, 1]), "Ô 1: go; Ô 2: goes");
  const verdict = { type: "TRUE_FALSE_NOT_GIVEN", payload: {} };
  assert.equal(describeAnswer(verdict, "TRUE"), "Đúng (TRUE)");
  assert.equal(describeAnswer(verdict, "FALSE"), "Sai (FALSE)");
  assert.equal(describeAnswer(verdict, "NOT_GIVEN"), "Không đề cập (NOT GIVEN)");
  assert.equal(describeAnswer(verdict, null), "Chưa trả lời");
});

test("counts server verdicts for accepted alternatives instead of regrading text", () => {
  const questions = [
    { type: "FILL_BLANK", answer: "DOESN’T LIKE", review: { correctAnswer: "does not like", isCorrect: true } },
    { type: "FILL_BLANK", answer: "doesnt like", review: { correctAnswer: "does not like", isCorrect: false } },
    { type: "MULTIPLE_CHOICE", answer: 1, review: { correctAnswer: 1, isCorrect: true } },
    { type: "FILL_BLANK", answer: "does not like" },
  ];
  assert.equal(countReviewedCorrect(questions), 2);
  assert.equal(countReviewedCorrect(undefined), 0);
});
