-- Add nullable ledger metadata. Existing transactions and balances remain untouched.
ALTER TABLE "coin_transactions"
  ADD COLUMN "reward_key" TEXT,
  ADD COLUMN "source" TEXT,
  ADD COLUMN "reference_id" TEXT,
  ADD COLUMN "metadata" JSONB;
CREATE UNIQUE INDEX "coin_transactions_reward_key_key" ON "coin_transactions"("reward_key");

ALTER TABLE "level_attempts" ADD COLUMN "coin_reason" TEXT;
ALTER TABLE "boss_attempts"
  ADD COLUMN "coin_awarded" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "coin_reason" TEXT;

CREATE TABLE "coin_conquest_claims" (
  "reward_key" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "target_type" TEXT NOT NULL,
  "target_id" TEXT NOT NULL,
  "attempt_id" TEXT,
  "legacy" BOOLEAN NOT NULL DEFAULT false,
  "claimed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "coin_conquest_claims_pkey" PRIMARY KEY ("reward_key"),
  CONSTRAINT "coin_conquest_claims_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "coin_conquest_claims_target_type_check" CHECK ("target_type" IN ('LEVEL', 'BOSS'))
);
CREATE UNIQUE INDEX "coin_conquest_claims_user_id_target_type_target_id_key"
  ON "coin_conquest_claims"("user_id", "target_type", "target_id");

-- A perfect result before this migration consumes the lifetime claim without paying Coin.
-- Progress covers older play that predates attempt snapshots; attempts cover any missing progress.
INSERT INTO "coin_conquest_claims" ("reward_key", "user_id", "target_type", "target_id", "legacy")
SELECT DISTINCT 'CONQUEST:LEVEL:' || prior."user_id" || ':' || prior."level_id",
  prior."user_id", 'LEVEL', prior."level_id", true
FROM (
  SELECT "user_id", "level_id" FROM "level_progress" WHERE "best_score" = 100
  UNION
  SELECT "user_id", "level_id" FROM "level_attempts" WHERE "status" = 'COMPLETED' AND "score" = 100
) prior
JOIN "levels" l ON l."id" = prior."level_id" AND l."order" BETWEEN 1 AND 5
ON CONFLICT DO NOTHING;

INSERT INTO "coin_conquest_claims" ("reward_key", "user_id", "target_type", "target_id", "legacy")
SELECT DISTINCT 'CONQUEST:BOSS:' || prior."user_id" || ':' || prior."boss_id",
  prior."user_id", 'BOSS', prior."boss_id", true
FROM (
  SELECT "user_id", "boss_id" FROM "boss_progress" WHERE "best_score" = 10
  UNION
  SELECT "user_id", "boss_id" FROM "boss_attempts" WHERE "status" = 'COMPLETED' AND "correct_count" = 10
) prior
ON CONFLICT DO NOTHING;
