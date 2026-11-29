BEGIN;

ALTER TABLE "users" ADD COLUMN "streak_freeze_count" INTEGER NOT NULL DEFAULT 0;

CREATE TABLE "daily_activities" (
    "user_id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "xp" INTEGER NOT NULL DEFAULT 0,
    "seconds" INTEGER NOT NULL DEFAULT 0,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "checked_in" BOOLEAN NOT NULL DEFAULT false,
    "freeze_used" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "daily_activities_pkey" PRIMARY KEY ("user_id", "date"),
    CONSTRAINT "daily_activities_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "daily_activities_date_user_id_idx" ON "daily_activities"("date", "user_id");

-- Bring completed attempts forward without awarding historical Coin or inventing check-ins.
WITH completed AS (
    SELECT "user_id", "completed_at", "started_at", COALESCE("score", 0) AS xp
    FROM "level_attempts"
    WHERE "status" = 'COMPLETED' AND "completed_at" IS NOT NULL AND NOT "teaching_fallback"
    UNION ALL
    SELECT "user_id", "completed_at", "started_at", "correct_count" * 10 AS xp
    FROM "boss_attempts"
    WHERE "status" = 'COMPLETED' AND "completed_at" IS NOT NULL
)
INSERT INTO "daily_activities" ("user_id", "date", "xp", "seconds", "attempts")
SELECT "user_id",
       ("completed_at" AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Ho_Chi_Minh')::date,
       SUM(xp)::integer,
       SUM(LEAST(1800, GREATEST(0, FLOOR(EXTRACT(EPOCH FROM "completed_at" - "started_at")))))::integer,
       COUNT(*)::integer
FROM completed
GROUP BY 1, 2;

COMMIT;
