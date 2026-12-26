ALTER TYPE "Role" ADD VALUE 'TEACHER';

CREATE TYPE "QuestionStatus" AS ENUM ('DRAFT', 'IN_REVIEW', 'PUBLISHED', 'ARCHIVED');

-- A null status preserves compatibility with the legacy curriculum publishers.
ALTER TABLE "questions"
  ADD COLUMN "status" "QuestionStatus",
  ADD COLUMN "created_by_id" TEXT,
  ADD COLUMN "reviewed_by_id" TEXT,
  ADD COLUMN "archived_at" TIMESTAMP(3),
  ADD COLUMN "review_note" TEXT,
  ADD COLUMN "version" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "supersedes_id" TEXT;

ALTER TABLE "questions"
  ADD CONSTRAINT "questions_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "questions_reviewed_by_id_fkey" FOREIGN KEY ("reviewed_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "questions_supersedes_id_fkey" FOREIGN KEY ("supersedes_id") REFERENCES "questions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE INDEX "questions_created_by_id_status_updated_at_idx" ON "questions"("created_by_id", "status", "updated_at");
CREATE INDEX "questions_status_updated_at_idx" ON "questions"("status", "updated_at");
CREATE INDEX "questions_reviewed_by_id_idx" ON "questions"("reviewed_by_id");
CREATE INDEX "questions_supersedes_id_idx" ON "questions"("supersedes_id");
