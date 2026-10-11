CREATE TYPE "QuestionDifficulty" AS ENUM ('EASY', 'MEDIUM', 'HARD');
CREATE TYPE "LevelAttemptStatus" AS ENUM ('ACTIVE', 'COMPLETED');

ALTER TABLE "questions" ADD COLUMN "code" TEXT,
  ADD COLUMN "difficulty" "QuestionDifficulty" NOT NULL DEFAULT 'EASY',
  ADD COLUMN "reviewed_at" TIMESTAMP(3),
  ADD COLUMN "published" BOOLEAN NOT NULL DEFAULT false;
CREATE UNIQUE INDEX "questions_level_id_code_key" ON "questions"("level_id", "code");
CREATE INDEX "questions_level_id_published_difficulty_idx" ON "questions"("level_id", "published", "difficulty");

CREATE TABLE "level_attempts" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "level_id" TEXT NOT NULL,
  "status" "LevelAttemptStatus" NOT NULL DEFAULT 'ACTIVE',
  "teaching_fallback" BOOLEAN NOT NULL DEFAULT false,
  "score" INTEGER,
  "stars" INTEGER,
  "coin_awarded" INTEGER,
  "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "completed_at" TIMESTAMP(3),
  CONSTRAINT "level_attempts_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "level_attempts_score_check" CHECK ("score" IS NULL OR "score" BETWEEN 0 AND 100),
  CONSTRAINT "level_attempts_stars_check" CHECK ("stars" IS NULL OR "stars" BETWEEN 0 AND 3)
);
CREATE INDEX "level_attempts_user_id_level_id_status_idx" ON "level_attempts"("user_id", "level_id", "status");
CREATE UNIQUE INDEX "level_attempts_one_active_per_user_level" ON "level_attempts"("user_id", "level_id") WHERE "status" = 'ACTIVE';

CREATE TABLE "level_attempt_questions" (
  "id" TEXT NOT NULL,
  "attempt_id" TEXT NOT NULL,
  "question_id" TEXT NOT NULL,
  "position" INTEGER NOT NULL,
  "type" "QuestionType" NOT NULL,
  "prompt" TEXT NOT NULL,
  "payload" JSONB NOT NULL,
  "correct_answer" JSONB NOT NULL,
  "difficulty" "QuestionDifficulty" NOT NULL,
  "submitted_answer" JSONB,
  "is_correct" BOOLEAN,
  CONSTRAINT "level_attempt_questions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "level_attempt_questions_position_check" CHECK ("position" BETWEEN 1 AND 10)
);
CREATE UNIQUE INDEX "level_attempt_questions_attempt_id_position_key" ON "level_attempt_questions"("attempt_id", "position");
CREATE UNIQUE INDEX "level_attempt_questions_attempt_id_question_id_key" ON "level_attempt_questions"("attempt_id", "question_id");

ALTER TABLE "level_attempts" ADD CONSTRAINT "level_attempts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "level_attempts" ADD CONSTRAINT "level_attempts_level_id_fkey" FOREIGN KEY ("level_id") REFERENCES "levels"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "level_attempt_questions" ADD CONSTRAINT "level_attempt_questions_attempt_id_fkey" FOREIGN KEY ("attempt_id") REFERENCES "level_attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "level_attempt_questions" ADD CONSTRAINT "level_attempt_questions_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
