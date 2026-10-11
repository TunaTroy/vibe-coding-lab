import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { inspectLevel1Publication, loadLevel1Bank, publishLevel1Bank } from '../src/curriculum/presentSimpleLevel1Publication';

async function main() {
  const action = process.argv[2];
  if (action !== '--check' && action !== '--apply') throw new Error('Use --check for a read-only preflight or --apply after explicit approval.');
  const bank = loadLevel1Bank();
  const prisma = new PrismaClient();
  try {
    const tense = await prisma.tense.findUnique({ where: { code: 'PRESENT_SIMPLE' } });
    if (!tense) throw new Error('PRESENT_SIMPLE tense does not exist.');
    const level = await prisma.level.findUnique({ where: { tenseId_order: { tenseId: tense.id, order: 1 } } });
    if (!level) throw new Error('Present Simple Level 1 does not exist.');
    const plan = await inspectLevel1Publication(prisma, level.id, bank);
    if (action === '--check') {
      console.log(`Level 1 preflight passed: ${bank.questions.length} reviewed questions; ${plan.toCreate} to create; ${plan.existing.length} existing rows preserved.`);
      return;
    }
    const result = await publishLevel1Bank(prisma, level.id, bank);
    console.log(`Published ${result.published} reviewed Level 1 questions. Existing history and attempt snapshots were preserved.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
