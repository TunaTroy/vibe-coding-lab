// Offline export: reads the draft and writes Markdown; never connects to a database.
import { writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { level2DraftFile, loadLevel2Draft } from '../src/curriculum/presentSimpleLevel2Draft';

const bank = loadLevel2Draft();
const output = dirname(level2DraftFile);
const lines = [
  '# Present Simple Level 2 — bản nháp để duyệt', '',
  '**Chưa được phê duyệt xuất bản. `published: false`. Không seed hoặc ghi cơ sở dữ liệu.**', '',
  '40 câu FILL_BLANK: 20 EASY, 16 MEDIUM, 4 HARD. Mỗi lượt: 5 EASY + 4 MEDIUM + 1 HARD.', '',
  'Nhập phần còn thiếu, có thể là một từ hoặc một cụm theo đề. Mỗi câu chỉ có một chỗ trống.', '',
  'Mã PS-L2-* là định danh biên tập ổn định, ánh xạ vào Question.code. Chưa cấp Question.id trong cơ sở dữ liệu.', '',
  'Chấp nhận đúng các đáp án liệt kê, sau khi chuẩn hóa chữ hoa/thường, khoảng trắng và dấu nháy đơn. Không đoán từ gần đúng.', '',
  'Các cách viết chỉ khác nhau do chuẩn hóa không được lặp lại trong danh sách đáp án. Đáp án, biến thể và lời giải chỉ được trả về sau khi nộp bài.', '',
];
for (const q of bank.questions) {
  lines.push(`## ${q.code} — ${q.difficulty}`, '',
    `**Đề:** ${q.prompt}`, '', `**Câu:** ${q.payload.sentence}`, '',
    `**Đáp án chính:** \`${q.correctAnswer}\``, '',
    `**Toàn bộ đáp án chấp nhận:** ${q.payload.acceptedAnswers.map(a => `\`${a}\``).join(' / ')}`, '',
    `**Giải thích:** ${q.payload.explanation}`, '',
    `**Kỹ năng:** \`${q.payload.metadata.grammarSkill}\``, '',
    `**Dấu hiệu ngữ pháp:** ${q.payload.metadata.grammarCue}`, '');
}
writeFileSync(join(output, 'present-simple-level2-review.md'), lines.join('\n') + '\n', 'utf8');

const skills = new Map<string, typeof bank.questions>();
for (const q of bank.questions) {
  const tag = q.payload.metadata.grammarSkill;
  skills.set(tag, [...(skills.get(tag) ?? []), q]);
}
const coverage = [
  '# Present Simple Level 2 — coverage and integration report', '',
  'Status: draft awaiting editorial approval. This export does not publish questions.', '',
  '| Difficulty | Bank | Per attempt | Share of bank |',
  '| --- | ---: | ---: | ---: |',
  ...(['EASY', 'MEDIUM', 'HARD'] as const).map(tier => {
    const count = bank.questions.filter(q => q.difficulty === tier).length;
    return `| ${tier} | ${count} | ${bank.attemptQuota[tier]} | ${count / 40 * 100}% |`;
  }), '',
  '| Grammar skill | Count | Stable codes |', '| --- | ---: | --- |',
  ...[...skills].map(([tag, questions]) => `| ${tag} | ${questions.length} | ${questions.map(q => q.code).join(', ')} |`), '',
  '## Difficulty progression', '',
  '- EASY: produce the verb form without answer options: -s/-es/-ies, vowel + y, base forms, be, have, routines and basic Do/Does.',
  '- MEDIUM: construct full negatives, distinguish do-support from be, return to the base verb after does, form WH and subject questions, place a frequency adverb with a correctly inflected verb, and identify the head of a subject.',
  '- HARD: apply those rules across two clauses, separating the relevant subject from nearby plural or singular nouns. H01 combines one-of agreement and contrasting clauses; H02 combines a modified singular subject, do-support and have; H03 separates a time clause from the main WH question and requires the complete auxiliary + plural subject + base verb fragment (do the children put); H04 contrasts adverb placement with a lexical verb and be.',
  '- Final editorial corrections: M16 explicitly asks about one person, preserving singular opens and WHO_SUBJECT_QUESTION. H03 now requires the full question fragment, preserving TWO_CLAUSE_WH_SUBJECT. All difficulty counts, skill tags and quotas remain unchanged.',
  '- Compared with Level 1, all answers must be produced rather than selected from four options; 5 of each 10 questions are MEDIUM/HARD. Level 1 already includes some complex subjects and clauses, so complexity alone is not a new skill. Level 2 adds written production, negative phrases/contractions, be forms, WH/subject-question structure and adverb positioning. Learner testing is still needed to confirm the experienced difficulty.', '',
  '## Sampling and snapshots', '',
  '- Existing LEVEL_QUOTAS[2] already equals 5 EASY / 4 MEDIUM / 1 HARD; no sampler change is needed.',
  '- Existing sampler excludes the two most recent completed attempts when possible, then relaxes the older exclusion before the newest. Every tier has four complete draws available, so the 20/16/4 bank can avoid both recent draws.',
  '- Sentence, accepted answers, policy version, grammar tag, cue and Vietnamese explanation live in payload JSON and are copied into attempt snapshots. Bank edits after start cannot alter those saved values.',
  '- Active responses whitelist only payload.sentence for FILL_BLANK. Completed review exposes the saved answer set and explanation.', '',
  '## Prisma and publication mapping', '',
  '- Question.code = stable editorial code; Question.id remains the generated database identity at a future approved publication.',
  '- Question.type = FILL_BLANK; difficulty = EASY/MEDIUM/HARD; correctAnswer remains a JSON string for existing review compatibility.',
  '- payload = { sentence, acceptedAnswers, explanation, metadata: { schemaVersion: 1, grammarSkill, grammarCue, gradingPolicy: FILL_BLANK_EXACT_V1 } }.',
  '- Draft has published=false and no reviewedAt timestamp. A future publication must follow the Level 1 additive, conflict-refusing pattern, map code within Level 2, and require explicit approval. No Level 2 publisher or seed hook was added.',
  '- No Prisma schema change or migration is required. Historical untagged fill answers, Level 1, Boss grading and Coin Economy rules keep their existing behavior.', '',
  '## Answer policy', '',
  '- Normalize Unicode NFC, trim surrounding whitespace, collapse internal whitespace, lowercase, and map curly/modifier/fullwidth apostrophes to ASCII apostrophe.',
  '- Match the entire normalized answer against the explicit saved acceptedAnswers list. Never remove punctuation, repair spelling, infer contractions, stem verbs, or accept extra words.',
  '- Full and contracted negatives are explicitly listed. Have-negatives request do-support, excluding have-got constructions. Frequency tasks specify adverb position, excluding otherwise possible emphatic orders. Single-word tasks exclude emphatic do/does and have-got paraphrases.',
  '- Review uses saved isCorrect and displays alternatives after completion. New grading policy is versioned so old snapshots are not silently reinterpreted.', '',
];
writeFileSync(join(output, 'present-simple-level2-coverage.md'), coverage.join('\n') + '\n', 'utf8');
console.log('Exported Level 2 review and coverage: 40 draft questions (20 EASY / 16 MEDIUM / 4 HARD); no database access.');
