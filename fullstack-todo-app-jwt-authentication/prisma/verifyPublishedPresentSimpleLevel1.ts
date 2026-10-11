import 'dotenv/config';
import assert from 'assert/strict';
import { randomUUID } from 'crypto';
import { PrismaClient } from '@prisma/client';
import { loadLevel1Bank } from '../src/curriculum/presentSimpleLevel1Publication';
import { prisma as attemptPrisma } from '../src/config/prisma';
import { LevelAttemptService } from '../src/services/levelAttemptService';

async function main() {
  const target = new URL(process.env.DATABASE_URL ?? '');
  assert.equal(target.hostname, 'localhost');
  assert.equal(target.pathname, '/todo_app');
  const db = new PrismaClient();
  let userId: string | undefined;
  try {
    const tense = await db.tense.findUniqueOrThrow({ where: { code: 'PRESENT_SIMPLE' } });
    const level = await db.level.findUniqueOrThrow({ where: { tenseId_order: { tenseId: tense.id, order: 1 } } });
    const all = await db.question.findMany({ where: { levelId: level.id } });
    const published = all.filter(q => q.published && q.reviewedAt && q.code);
    const source = loadLevel1Bank();
    assert.equal(published.length, 40);
    assert.equal(all.filter(q => !q.published).length, 10);
    assert.equal(published.filter(q => q.difficulty === 'EASY').length, 28);
    assert.equal(published.filter(q => q.difficulty === 'MEDIUM').length, 12);
    for (const q of published) {
      const reviewed = source.questions.find(item => item.code === q.code);
      assert.ok(reviewed);
      assert.equal(q.prompt, reviewed.prompt);
      assert.equal(q.correctAnswer, reviewed.correctAnswer);
      assert.deepEqual(q.payload, { options: reviewed.payload.options, explanation: reviewed.explanation });
    }
    const byId = new Map(all.map(q => [q.id, q]));
    const user = await db.user.create({ data: { email: `level1-smoke-${randomUUID()}@test.local` } });
    userId = user.id;
    const service = new LevelAttemptService();
    const previous = new Set<string>();
    let changedOptionOrder = false;
    for (let run = 0; run < 3; run++) {
      const attempt = await service.start(user.id, level.id);
      assert.equal(attempt.questions.length, 10);
      assert.equal(attempt.teachingFallback, false);
      assert.deepEqual((await service.start(user.id, level.id)).questions, attempt.questions);
      assert.deepEqual((await service.get(user.id, attempt.id)).questions, attempt.questions);
      assert.equal(attempt.result, null);
      assert.equal(attempt.questions.every(q => !('review' in q)), true);
      assert.equal(attempt.questions.filter(q => byId.get(q.questionId)?.difficulty === 'EASY').length, 7);
      assert.equal(attempt.questions.filter(q => byId.get(q.questionId)?.difficulty === 'MEDIUM').length, 3);
      for (let i = 0; i < attempt.questions.length; i++) {
        const q = attempt.questions[i];
        const original = byId.get(q.questionId);
        assert.ok(original?.published && original.code?.startsWith('PS-L1-'));
        assert.equal(previous.has(q.questionId), false);
        const options = (q.payload as { options: string[] }).options;
        const originalOptions = (original.payload as { options: string[] }).options;
        assert.equal(options.length, 4);
        assert.deepEqual([...options].sort(), [...originalOptions].sort());
        assert.equal('hint' in (q.payload as object), false);
        assert.equal('explanation' in (q.payload as object), false);
        if (options.some((option, index) => option !== originalOptions[index])) changedOptionOrder = true;
        const correct = options.indexOf(originalOptions[original.correctAnswer as number]);
        assert.ok(correct >= 0);
        const selected = run === 0 && i === 0 ? (correct + 1) % 4 : correct;
        await service.saveAnswer(user.id, attempt.id, q.id, selected);
        if (i === 0) {
          assert.equal((await service.get(user.id, attempt.id)).questions[0].answer, selected);
          assert.deepEqual((await service.start(user.id, level.id)).questions.map(item => item.payload), attempt.questions.map(item => item.payload));
        }
      }
      const completed = await service.submit(user.id, attempt.id);
      assert.equal(completed.result?.score, run === 0 ? 90 : 100);
      assert.equal(completed.result?.coinAwarded, run === 0 ? level.coinReward : 0);
      for (const q of completed.questions) {
        const original = byId.get(q.questionId)!;
        const sourcePayload = original.payload as { options: string[]; explanation: string };
        const displayed = (q.payload as { options: string[] }).options;
        assert.equal(displayed[q.review!.correctAnswer as number], sourcePayload.options[original.correctAnswer as number]);
        assert.equal(q.review!.explanation, sourcePayload.explanation);
        assert.equal(q.review!.isCorrect, q.answer === q.review!.correctAnswer);
      }
      assert.deepEqual((await service.get(user.id, attempt.id)).questions, completed.questions);
      assert.deepEqual((await service.submit(user.id, attempt.id)).result, completed.result);
      for (const q of attempt.questions) previous.add(q.questionId);
    }
    assert.equal(changedOptionOrder, true);
    assert.equal((await db.user.findUniqueOrThrow({ where: { id: user.id } })).coinBalance, level.coinReward);
    assert.equal(await db.coinTransaction.count({ where: { userId: user.id } }), 1);
    console.log('Local Level 1 verification passed: 40 published (28 EASY, 12 MEDIUM), three distinct 7/3 attempts, stable resume, hidden active answers, completed snapshot explanations, one coin award.');
  } finally {
    if (userId) await db.user.delete({ where: { id: userId } });
    await db.$disconnect();
    await attemptPrisma.$disconnect();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
