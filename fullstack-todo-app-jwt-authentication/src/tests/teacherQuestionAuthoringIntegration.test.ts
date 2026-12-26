import { Question, Role } from '@prisma/client';
import { OAuth2Client } from 'google-auth-library';
import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../app';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { isPublishedQuestion, publishedQuestionWhere } from '../services/questionBankPolicy';

const id = randomUUID();
const teacherPath = '/api/teacher/questions';
const adminPath = '/api/admin/questions';
const content = {
  type: 'MULTIPLE_CHOICE', difficulty: 'EASY', prompt: 'She ___ to class.',
  payload: { options: ['go', 'goes', 'going', 'gone'], explanation: 'Third person singular.' }, correctAnswer: 1,
};
type User = { id: string; email: string; role: Role };
let owner: User, other: User, admin: User, student: User;
let levelId: string, level2Id: string, bossLevelId: string, tenseId: string;
let createdTense = false;
const createdLevels: string[] = [];
const userIds: string[] = [];

const session = (user: User, role = user.role) =>
  'token=' + jwt.sign({ sub: user.id, email: user.email, role }, env.JWT_SECRET);
const create = (question: unknown = content, target = levelId, supersedesId?: string) => request(app)
  .post(teacherPath).set('Cookie', session(owner)).send({ levelId: target, question, supersedesId });
const submit = (q: Pick<Question, 'id' | 'version'>) =>
  request(app).post(`${teacherPath}/${q.id}/submit`).set('Cookie', session(owner)).send({ version: q.version });
const decide = (verb: string, q: Pick<Question, 'id' | 'version'>, extras = {}, actor = admin) =>
  request(app).post(`${adminPath}/${q.id}/${verb}`).set('Cookie', session(actor)).send({ version: q.version, ...extras });

async function draft() {
  const response = await create().expect(201);
  return response.body as Question;
}

async function submitDraft(q: Question) {
  const result = await submit(q).expect(200);
  return result.body as Question;
}

beforeAll(async () => {
  const url = new URL(process.env.DATABASE_URL ?? '');
  expect(url.hostname).toBe('localhost');
  expect(url.port).toBe('5432');
  expect(url.pathname).toMatch(/^\/todo_app_coin_test_\d+$/);
  const [db] = await prisma.$queryRaw<{ name: string; address: string; port: number; schema: string }[]>
    `SELECT current_database() AS name, inet_server_addr()::text AS address, inet_server_port() AS port, current_schema() AS schema`;
  expect(db).toMatchObject({ name: url.pathname.slice(1), port: 5432, schema: 'public' });
  expect(['::1/128', '127.0.0.1/32']).toContain(db.address);
  const tense = await prisma.tense.findUnique({ where: { code: 'PRESENT_SIMPLE' } });
  tenseId = tense?.id ?? (await prisma.tense.create({ data: { code: 'PRESENT_SIMPLE', name: 'Test Present Simple', order: 1 } })).id;
  createdTense = !tense;
  const ensureLevel = async (order: number, isBoss = false) => {
    const existing = await prisma.level.findUnique({ where: { tenseId_order: { tenseId, order } } });
    if (existing) return existing.id;
    const row = await prisma.level.create({ data: { tenseId, order, passScore: 70, coinReward: 50, isBoss } });
    createdLevels.push(row.id);
    return row.id;
  };
  [levelId, level2Id, bossLevelId] = [await ensureLevel(1), await ensureLevel(2), await ensureLevel(6, true)];
  [owner, other, admin, student] = await Promise.all(([Role.TEACHER, Role.TEACHER, Role.ADMIN, Role.STUDENT]).map(
    (role, i) => prisma.user.create({ data: { email: `authoring-${id}-${i}@test.local`, role } }),
  ));
  userIds.push(owner.id, other.id, admin.id, student.id);
});

afterEach(async () => {
  if (!owner) return;
  await prisma.levelAttempt.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.question.deleteMany({ where: { createdById: owner.id, supersedesId: { not: null } } });
  await prisma.question.deleteMany({ where: { OR: [{ createdById: owner.id }, { code: { startsWith: id } }] } });
});

afterAll(async () => {
  if (owner) {
    await prisma.user.deleteMany({ where: { OR: [{ id: { in: userIds } }, { email: { endsWith: `-${id}@test.local` } }] } });
    await prisma.level.deleteMany({ where: { id: { in: createdLevels } } });
    if (createdTense) await prisma.tense.delete({ where: { id: tenseId } });
  }
  await prisma.$disconnect();
});

it('scopes teacher edits, lists and details, and lets Admin read the review queue', async () => {
  const q = await draft();
  await request(app).get(`${teacherPath}/${q.id}`).set('Cookie', session(owner)).expect(200);
  await request(app).get(`${teacherPath}/${q.id}`).set('Cookie', session(other)).expect(404);
  await request(app).put(`${teacherPath}/${q.id}`).set('Cookie', session(other))
    .send({ version: q.version, question: content }).expect(404);
  const list = await request(app).get(teacherPath).query({ status: 'DRAFT', levelId }).set('Cookie', session(admin)).expect(200);
  expect(list.body.items).toEqual(expect.arrayContaining([expect.objectContaining({ id: q.id })]));
  expect(list.body.items[0]).not.toHaveProperty('correctAnswer');
  const own = await request(app).get(teacherPath).set('Cookie', session(other)).expect(200);
  expect(own.body).toEqual({ items: [], next: null });
});

it('paginates owned questions with a stable cursor', async () => {
  await draft();
  await draft();
  const first = await request(app).get(teacherPath).query({ limit: 1 }).set('Cookie', session(owner)).expect(200);
  expect(first.body.items).toHaveLength(1);
  expect(first.body.next).toBe(first.body.items[0].id);
  const second = await request(app).get(teacherPath).query({ limit: 1, before: first.body.next }).set('Cookie', session(owner)).expect(200);
  expect(second.body.items).toHaveLength(1);
  expect(second.body.items[0].id).not.toBe(first.body.next);
  expect(second.body.next).toBeNull();
});

it('rejects students, expired ownership and sessions for deleted users', async () => {
  await request(app).get(teacherPath).set('Cookie', session(student, Role.TEACHER)).expect(403);
  await request(app).get(teacherPath).expect(401);
  await request(app).get(teacherPath).set('Cookie', session({ ...owner, id: 'absent' })).expect(401);
  await request(app).post(teacherPath).set('Cookie', session(admin)).send({ levelId, question: content }).expect(403);
  const q = await submitDraft(await draft());
  await decide('publish', q, {}, owner).expect(403);
  const result = await request(app).get(teacherPath).set('Cookie', session(owner, Role.STUDENT)).expect(200);
  expect(result.headers['cache-control']).toBe('no-store');
});

it('rejects invalid writes and forwards unexpected errors without their details', async () => {
  await create(content, bossLevelId).expect(404);
  await create(content, level2Id).expect(422);
  await request(app).post(teacherPath).set('Cookie', session(owner)).send({ levelId, question: content, createdById: other.id }).expect(400);
  await request(app).get(teacherPath).query({ limit: 51 }).set('Cookie', session(owner)).expect(400);
  await request(app).post(teacherPath).set('Cookie', session(owner)).send({ question: 'x'.repeat(110000) }).expect(413);
  const failure = jest.spyOn(prisma.question, 'findMany').mockRejectedValueOnce(new Error('internal detail'));
  try {
    const result = await request(app).get(teacherPath).set('Cookie', session(owner)).expect(500);
    expect(result.body).toEqual({ message: 'Internal server error.' });
  } finally { failure.mockRestore(); }
});

it('edits only the current draft and records rejection and resubmission', async () => {
  const q = await draft();
  const put = (version: number) => request(app).put(`${teacherPath}/${q.id}`).set('Cookie', session(owner))
    .send({ version, question: { ...content, prompt: 'He ___ to class.' } });
  const edit = await put(q.version).expect(200);
  await put(q.version).expect(409);
  const inReview = await submitDraft(edit.body);
  await put(inReview.version).expect(409);
  await decide('reject', inReview, { reason: ' ' }).expect(400);
  await decide('reject', { ...inReview, version: inReview.version + 1 }, { reason: 'Clarify.' }).expect(409);
  const rejected = await decide('reject', inReview, { reason: 'Clarify.' }).expect(200);
  expect(rejected.body).toMatchObject({ status: 'DRAFT', reviewedById: admin.id, reviewNote: 'Clarify.' });
  expect((await submitDraft(rejected.body)).reviewNote).toBeNull();
});

it('revalidates stored data and Level configuration when approving', async () => {
  const pending = await submitDraft(await draft());
  await prisma.question.update({ where: { id: pending.id }, data: { payload: {} } });
  await decide('publish', pending).expect(422);
  await prisma.question.update({ where: { id: pending.id }, data: { payload: content.payload } });
  const level = await prisma.level.findUniqueOrThrow({ where: { id: levelId } });
  await prisma.level.update({ where: { id: levelId }, data: { passScore: 0 } });
  try {
    await decide('publish', pending).expect(422);
  } finally { await prisma.level.update({ where: { id: levelId }, data: { passScore: level.passScore } }); }
  await decide('archive', pending).expect(409);
});

it('publishes once under concurrency and rejects mutation of the published row', async () => {
  const pending = await submitDraft(await draft());
  const responses = await Promise.all([decide('publish', pending), decide('publish', pending)]);
  expect(responses.map(r => r.status)).toEqual([200, 200]);
  expect(responses[0].body).toEqual(responses[1].body);
  expect(responses[0].body).toMatchObject({ status: 'PUBLISHED', version: pending.version + 1, reviewedById: admin.id });
  await request(app).put(`${teacherPath}/${pending.id}`).set('Cookie', session(owner))
    .send({ version: pending.version + 1, question: content }).expect(409);
  await decide('archive', responses[0].body).expect(409);
  expect((await prisma.question.findUniqueOrThrow({ where: { id: pending.id } })).status).toBe('PUBLISHED');
});

it('uses the same published rules at the database and sampler boundaries', async () => {
  const pending = await submitDraft(await draft());
  const live = (await decide('publish', pending).expect(200)).body as Question;
  const legacyData = { ...content, type: 'MULTIPLE_CHOICE' as const, difficulty: 'EASY' as const,
    levelId, order: 20, published: true, reviewedAt: new Date() };
  await prisma.question.createMany({ data: [
    { ...legacyData, code: `${id}-legacy` },
    { ...legacyData, code: `${id}-archived`, status: 'ARCHIVED', archivedAt: new Date() },
    { ...legacyData, code: `${id}-review`, status: 'IN_REVIEW' },
    { ...legacyData, code: `${id}-unreviewed`, reviewedAt: null },
    { ...legacyData, code: null, createdById: owner.id },
  ] });
  const filter = { levelId, OR: [{ code: { startsWith: id } }, { createdById: owner.id }] };
  const all = await prisma.question.findMany({ where: filter });
  const visible = await prisma.question.findMany({ where: { AND: [filter, publishedQuestionWhere] } });
  expect(visible.map(q => q.id).sort()).toEqual(all.filter(isPublishedQuestion).map(q => q.id).sort());
  expect(visible.map(q => q.code).sort()).toEqual([live.code, `${id}-legacy`].sort());
});

it('leaves pinned legacy rows read-only and rejects a wrong-Level revision', async () => {
  const legacy = await prisma.question.create({ data: {
    ...content, type: 'MULTIPLE_CHOICE', difficulty: 'EASY', levelId, order: 20, code: `${id}-pinned`, published: true, reviewedAt: new Date(),
  } });
  await decide('archive', legacy).expect(404);
  await create(content, levelId, legacy.id).expect(404);
  const q = await draft();
  await create(content, levelId, q.id).expect(409);
  const published = (await decide('publish', await submitDraft(q)).expect(200)).body;
  await create({
    ...content, type: 'FILL_BLANK', payload: { sentence: 'She ___ home.', acceptedAnswers: ['goes'], explanation: 'Grading cue.' },
    correctAnswer: 'goes',
  }, level2Id, published.id).expect(409);
});

it('protects keys before submission and preserves the saved snapshot through replacement', async () => {
  const payload = { sentence: 'She ___ to school.', acceptedAnswers: ['goes'], explanation: 'Test guidance.' };
  const fill = { type: 'FILL_BLANK', difficulty: 'HARD', prompt: 'Complete the sentence.', payload, correctAnswer: 'goes' };
  const first = (await create(fill, level2Id).expect(201)).body as Question;
  const live = (await decide('publish', await submitDraft(first)).expect(200)).body as Question;
  const quota = ['EASY', 'MEDIUM'] as const;
  const bank = Array.from({ length: 40 }, (_, i) => ({
    ...fill, type: 'FILL_BLANK' as const, difficulty: quota[i % 2], levelId: level2Id, order: 20 + i,
    code: `${id}-privacy-${i}`, published: true, reviewedAt: new Date(),
  }));
  await prisma.question.createMany({ data: bank });
  await prisma.levelProgress.create({ data: { userId: student.id, levelId, bestScore: 80, passedAt: new Date() } });
  const start = await request(app).post(`/api/levels/${level2Id}/attempts`).set('Cookie', session(student)).expect(200);
  const get = await request(app).get(`/api/levels/attempts/${start.body.id}`).set('Cookie', session(student)).expect(200);
  for (const body of [start.body, get.body]) {
    const authored = body.questions.find((q: { questionId: string }) => q.questionId === live.id);
    expect(authored.payload).toEqual({ sentence: payload.sentence });
    expect(JSON.stringify(body.questions)).not.toMatch(/"(correctAnswer|acceptedAnswers|createdById|reviewNote|status|metadata)"/);
    expect(body.result).toBeNull();
    expect(authored).not.toHaveProperty('review');
  }
  const replacement = (await create({
    ...fill, prompt: 'Replace this sentence.',
  }, level2Id, live.id).expect(201)).body as Question;
  const competing = (await create(fill, level2Id, live.id).expect(201)).body as Question;
  const competingReview = await submitDraft(competing);
  const upgraded = (await decide('publish', await submitDraft(replacement)).expect(200)).body as Question;
  await decide('publish', competingReview).expect(409);
  expect((await prisma.question.findUniqueOrThrow({ where: { id: live.id } })).status).toBe('ARCHIVED');
  const snapshot = await prisma.levelAttemptQuestion.findFirstOrThrow({ where: { attemptId: start.body.id, questionId: live.id } });
  expect(snapshot.prompt).toBe(live.prompt);
  expect(snapshot.correctAnswer).toBe('goes');
  const saved = await request(app).put(`/api/levels/attempts/${start.body.id}/answers`).set('Cookie', session(student))
    .send({ questionId: snapshot.id, answer: 'goes' }).expect(200);
  expect(saved.body).toEqual({ questionId: snapshot.id, saved: true });
  const resumed = await request(app).get(`/api/levels/attempts/${start.body.id}`).set('Cookie', session(student)).expect(200);
  expect(JSON.stringify(resumed.body.questions)).not.toMatch(/"(correctAnswer|acceptedAnswers|createdById|reviewNote|status)"/);
  const remaining = await prisma.levelAttemptQuestion.findMany({
    where: { attemptId: start.body.id, id: { not: snapshot.id } },
  });
  for (const question of remaining) {
    await request(app).put(`/api/levels/attempts/${start.body.id}/answers`).set('Cookie', session(student))
      .send({ questionId: question.id, answer: question.correctAnswer }).expect(200);
  }
  const result = await request(app).post(`/api/levels/attempts/${start.body.id}/submit`).set('Cookie', session(student)).expect(200);
  expect(result.body.result).toMatchObject({ score: 100, correctAnswers: { [snapshot.id]: 'goes' } });
  expect(result.body.questions.find((q: { id: string }) => q.id === snapshot.id).review)
    .toMatchObject({ correctAnswer: 'goes', acceptedAnswers: ['goes'], isCorrect: true });
  await decide('archive', upgraded).expect(409);
  await prisma.question.create({ data: { ...bank[0], code: `${id}-backup-hard`, difficulty: 'HARD' } });
  await decide('archive', upgraded).expect(200);
});

it('never provisions a privileged role on registration or Google signup', async () => {
  const clientId = env.GOOGLE_CLIENT_ID;
  env.GOOGLE_CLIENT_ID = 'authoring-test-client';
  const verify = jest.spyOn(OAuth2Client.prototype, 'verifyIdToken');
  try {
    for (const role of [Role.TEACHER, Role.ADMIN]) {
      const registered = await request(app).post('/auth/register')
        .send({ email: `register-${role}-${id}@test.local`, password: randomUUID(), role }).expect(201);
      expect(registered.body.user.role).toBe('STUDENT');
      verify.mockResolvedValueOnce({ getPayload: () => ({
        sub: `${role}-${id}`, email: `google-${role}-${id}@test.local`, email_verified: true, role,
      }) } as never);
      const google = await request(app).post('/auth/google').send({ idToken: 'mock-token', role }).expect(200);
      expect(google.body.user.role).toBe('STUDENT');
      const users = await prisma.user.findMany({ where: { id: { in: [registered.body.user.id, google.body.user.id] } } });
      expect(users.map(u => u.role)).toEqual(['STUDENT', 'STUDENT']);
    }
  } finally { verify.mockRestore(); env.GOOGLE_CLIENT_ID = clientId; }
});
