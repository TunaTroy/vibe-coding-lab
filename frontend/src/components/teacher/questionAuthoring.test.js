import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { dirname } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { buildSync } from "esbuild";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyQuestion, publicQuestion, questionFromRecord, runQuestionAction, validateQuestion } from "./questionFormModel.js";

const require = createRequire(import.meta.url);
const Module = require("node:module");

function load(relativePath, imports = {}) {
  const filename = fileURLToPath(new URL(relativePath, import.meta.url));
  const code = buildSync({
    entryPoints: [filename], bundle: true, write: false, platform: "node", format: "cjs", jsx: "automatic",
    external: ["react", "react/jsx-runtime", ...Object.keys(imports)],
    define: { "import.meta.env.PROD": "true", "import.meta.env.VITE_API_URL": '""' },
  }).outputFiles[0].text;
  const compiled = new Module(filename);
  compiled.filename = filename;
  compiled.paths = Module._nodeModulePaths(dirname(filename));
  const original = compiled.require.bind(compiled);
  compiled.require = name => Object.hasOwn(imports, name) ? imports[name] : original(name);
  compiled._compile(code, filename);
  return compiled.exports;
}

const service = load("../../services/teacherQuestionService.js");
const QuestionPreview = load("./QuestionPreview.jsx").default;
const common = { prompt: "Choose the right answer.", difficulty: "EASY" };
const explanation = "This is the editorial explanation.";
const cases = [
  { ...common, type: "MULTIPLE_CHOICE", payload: { options: ["Go", "Goes", "Going", "Gone"], explanation }, correctAnswer: 1 },
  { ...common, type: "FILL_BLANK", payload: { sentence: "She ___ home.", acceptedAnswers: ["goes"], explanation }, correctAnswer: "goes" },
  { ...common, type: "MATCHING", payload: { left: ["A", "B", "C", "D"], right: ["1", "2", "3", "4"], explanation }, correctAnswer: [1, 0, 3, 2] },
  { ...common, type: "CLOZE", payload: { segments: ["He ", " each day."], bank: ["walks", "walk"], explanation }, correctAnswer: [0] },
  { ...common, type: "TRUE_FALSE_NOT_GIVEN", payload: { passage: "Mai likes trains.", statement: "Mai likes buses.", explanation }, correctAnswer: "NOT_GIVEN" },
];

for (const question of cases) {
  test(`creates a valid ${question.type} through the shared cookie API`, async t => {
    const calls = [];
    t.mock.method(globalThis, "fetch", async (url, options) => {
      calls.push({ url, options });
      return Response.json({ id: "new-id", status: "DRAFT", version: 0 }, { status: 201 });
    });
    assert.equal(emptyQuestion(question.type).type, question.type);
    const validated = validateQuestion(question);
    assert.deepEqual(validated.errors, {});
    assert.deepEqual(validated.question, question);
    assert.equal((await service.createTeacherQuestion("level", validated.question)).id, "new-id");
    assert.equal(calls[0].url, "/api/teacher/questions");
    assert.equal(calls[0].options.credentials, "include");
    assert.deepEqual(JSON.parse(calls[0].options.body), { levelId: "level", question });
    assert.equal(Object.keys(validateQuestion(emptyQuestion(question.type)).errors).length > 0, true);
  });
}

test("uses the API cursor, level and status without inferring a page number", async t => {
  let call;
  t.mock.method(globalThis, "fetch", async url => {
    call = url;
    return Response.json({ items: [], next: null });
  });
  assert.deepEqual(await service.listTeacherQuestions({ levelId: "level/1", before: "long cursor", status: "IN_REVIEW" }), { items: [], next: null });
  const url = new URL(call, "https://test.invalid");
  assert.equal(url.pathname, "/api/teacher/questions");
  assert.deepEqual(Object.fromEntries(url.searchParams), { levelId: "level/1", status: "IN_REVIEW", before: "long cursor" });
});

test("discovers non-Boss Levels 1–5 only from the real curriculum response shape", async t => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async url => {
    calls.push(url);
    return calls.length === 1 ? Response.json({ tenses: [{ code: "OTHER" }, { code: "PRESENT_SIMPLE", id: "ps" }] })
      : Response.json({ levels: [{ id: 3, order: 3 }, { id: 1, order: 1 }, { id: 5, order: 5, isBoss: true }, { id: 6, order: 6 }] });
  });
  assert.deepEqual((await service.getAuthoringLevels()).map(level => level.id), [1, 3]);
  assert.deepEqual(calls, ["/api/tenses", "/api/tenses/ps/levels"]);
});

test("does not infer Level IDs when Present Simple is missing", async t => {
  const fetchStub = t.mock.method(globalThis, "fetch", async () => Response.json({ tenses: [] }));
  assert.deepEqual(await service.getAuthoringLevels(), []);
  assert.equal(fetchStub.mock.callCount(), 1);
});

test("sends backend versions, supersedesId and trimmed reject reason from the caller", async t => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push([url, options.method, JSON.parse(options.body)]);
    return Response.json({});
  });
  await service.createTeacherQuestion("level", cases[0], "old-id");
  await service.editTeacherQuestion("q/1", 7, cases[0]);
  await service.submitTeacherQuestion("q", 8);
  await service.publishTeacherQuestion("q", 9);
  await service.rejectTeacherQuestion("q", 9, "Clarify this.");
  await service.archiveTeacherQuestion("q", 10);
  assert.deepEqual(calls, [
    ["/api/teacher/questions", "POST", { levelId: "level", question: cases[0], supersedesId: "old-id" }],
    ["/api/teacher/questions/q%2F1", "PUT", { version: 7, question: cases[0] }],
    ["/api/teacher/questions/q/submit", "POST", { version: 8 }],
    ["/api/admin/questions/q/publish", "POST", { version: 9 }],
    ["/api/admin/questions/q/reject", "POST", { version: 9, reason: "Clarify this." }],
    ["/api/admin/questions/q/archive", "POST", { version: 10 }],
  ]);
});

test("distinguishes stale-version 409 from a bank-shortage 409", async t => {
  const messages = ["Question is no longer an editable draft at this version.", "Change would leave the reviewed question bank below its requirements."];
  let attempt = 0;
  t.mock.method(globalThis, "fetch", async () => Response.json({ message: messages[attempt++] }, { status: 409 }));
  await assert.rejects(service.editTeacherQuestion("q", 1, cases[0]), error => {
    assert.equal(error.status, 409);
    assert.equal(service.questionActionError(error).refresh, true);
    return true;
  });
  await assert.rejects(service.archiveTeacherQuestion("q", 2), error => {
    const display = service.questionActionError(error);
    assert.equal(display.refresh, false);
    assert.match(display.message, /không còn đủ số câu/);
    return true;
  });
});

test("leaves pending form contents intact after a network failure", async t => {
  t.mock.method(globalThis, "fetch", async () => { throw new TypeError("Socket closed"); });
  const input = { ...cases[0], prompt: " Chuẩn bị bài mới. " };
  const { question } = validateQuestion(input);
  const gate = { current: false };
  await assert.rejects(runQuestionAction(gate, () => service.editTeacherQuestion("q", 4, question)), error => {
    assert.equal(error.status, 0);
    assert.match(service.questionActionError(error).message, /vẫn được giữ/);
    return true;
  });
  assert.equal(input.prompt, " Chuẩn bị bài mới. ");
  assert.equal(question.prompt, "Chuẩn bị bài mới.");
  assert.equal(gate.current, false);
});

test("a double submit sends only one versioned request", async t => {
  let release;
  const wait = new Promise(resolve => { release = resolve; });
  const fetchStub = t.mock.method(globalThis, "fetch", async (_url, options) => {
    assert.deepEqual(JSON.parse(options.body), { version: 4 });
    await wait;
    return Response.json({ status: "IN_REVIEW" });
  });
  const gate = { current: false };
  const first = runQuestionAction(gate, () => service.submitTeacherQuestion("q", 4));
  assert.equal(await runQuestionAction(gate, () => service.submitTeacherQuestion("q", 4)), undefined);
  assert.equal(fetchStub.mock.callCount(), 1);
  release();
  assert.equal((await first).status, "IN_REVIEW");
});

test("shows field-level errors for duplicate choices and invalid mappings", () => {
  assert.match(validateQuestion({ ...cases[0], payload: { ...cases[0].payload, options: ["A", " a ", "C", "D"] } }).errors["payload.options"], /khác nhau/);
  assert.match(validateQuestion({ ...cases[2], correctAnswer: [0, 0, 3, 2] }).errors.correctAnswer, /một lần/);
  assert.match(validateQuestion({ ...cases[2], correctAnswer: [0, 1, 2, 4] }).errors["correctAnswer.3"], /hợp lệ/);
  assert.match(validateQuestion({ ...cases[3], correctAnswer: [] }).errors.correctAnswer, /mỗi ô trống/i);
});

test("mirrors the fill-blank normalizer and one-blank requirement", () => {
  const question = { ...cases[1], correctAnswer: "DON’T", payload: { ...cases[1].payload, acceptedAnswers: ["don't"] } };
  assert.deepEqual(validateQuestion(question).errors, {});
  const duplicateBlank = { ...question, payload: { ...question.payload, sentence: "She ___ and ___." } };
  assert.match(validateQuestion(duplicateBlank).errors["payload.sentence"], /đúng một/);
  assert.match(validateQuestion({ ...question, correctAnswer: "does" }).errors.correctAnswer, /phải có trong/);
});

test("enforces cloze distractors and the backend text limits", () => {
  const invalid = { ...cases[3], payload: { ...cases[3].payload, segments: ["", "", ""] }, correctAnswer: [0, 1] };
  assert.match(validateQuestion(invalid).errors["payload.bank"], /ngoài các đáp án/);
  const long = { ...cases[4], payload: { ...cases[4].payload, passage: "a".repeat(4001) } };
  assert.match(validateQuestion(long).errors["payload.passage"], /4000/);
});

test("only sends writable data from an existing published record", () => {
  const stored = { ...cases[1], status: "PUBLISHED", version: 2, createdById: "private",
    payload: { ...cases[1].payload, metadata: { gradingPolicy: "FILL_BLANK_EXACT_V1" } } };
  assert.deepEqual(questionFromRecord(stored), cases[1]);
});

test("student preview uses a type allowlist and renders malicious markup as text", () => {
  const stored = { ...cases[0], prompt: '<img src=x onerror="alert(1)">', reviewNote: "Private note",
    payload: { ...cases[0].payload, correctAnswer: 1, acceptedAnswers: ["Private variant"] } };
  assert.deepEqual(Object.keys(publicQuestion(stored).payload), ["options"]);
  assert.equal(Object.hasOwn(publicQuestion(stored), "correctAnswer"), false);
  const html = renderToStaticMarkup(createElement(QuestionPreview, { question: stored }));
  assert.match(html, /&lt;img src=x onerror=&quot;alert\(1\)&quot;&gt;/);
  assert.doesNotMatch(html, /<img|editorial explanation|Private note|Private variant/);
});

test("guard redirects a student and restricts role-specific routes", () => {
  let role = "STUDENT";
  const { default: Access } = load("./QuestionAccess.jsx", {
    "../../hooks/useAuth": { useAuth: () => ({ user: { role } }) },
    "react-router-dom": { Navigate: ({ to }) => createElement("span", null, to), Outlet: () => "allowed" },
  });
  assert.match(renderToStaticMarkup(createElement(Access)), /\/home/);
  role = "TEACHER";
  assert.equal(renderToStaticMarkup(createElement(Access)), "allowed");
  assert.match(renderToStaticMarkup(createElement(Access, { only: "ADMIN" })), /\/teacher\/questions/);
  role = "ADMIN";
  assert.equal(renderToStaticMarkup(createElement(Access, { only: "ADMIN" })), "allowed");
  assert.match(renderToStaticMarkup(createElement(Access, { only: "TEACHER" })), /\/teacher\/questions/);
});
