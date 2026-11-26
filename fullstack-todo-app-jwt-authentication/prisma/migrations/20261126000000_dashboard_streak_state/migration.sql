BEGIN;

CREATE TYPE "MilestoneKind" AS ENUM ('STREAK', 'LEVEL');

CREATE TABLE "streak_states" (
    "user_id" TEXT PRIMARY KEY REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "last_active_date" DATE,
    "current_count" INTEGER NOT NULL DEFAULT 0,
    "longest_count" INTEGER NOT NULL DEFAULT 0,
    "freeze_balance" INTEGER NOT NULL DEFAULT 0,
    "total_xp" INTEGER NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "streak_states_counts_check" CHECK (
        "current_count" >= 0 AND "longest_count" >= "current_count"
        AND "freeze_balance" >= 0 AND "total_xp" >= 0
        AND ("last_active_date" IS NULL) = ("current_count" = 0)
    )
);

CREATE TABLE "milestones" (
    "id" TEXT PRIMARY KEY,
    "kind" "MilestoneKind" NOT NULL,
    "title" TEXT NOT NULL,
    "threshold" INTEGER NOT NULL,
    "coin_reward" INTEGER NOT NULL,
    "sort_order" INTEGER NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "milestones_reward_check" CHECK ("threshold" > 0 AND "coin_reward" > 0)
);

CREATE TABLE "user_milestones" (
    "user_id" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "milestone_id" TEXT NOT NULL REFERENCES "milestones"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    "claimed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reward_key" TEXT NOT NULL,
    PRIMARY KEY ("user_id", "milestone_id")
);
CREATE UNIQUE INDEX "user_milestones_reward_key_key" ON "user_milestones"("reward_key");

INSERT INTO "milestones" ("id", "kind", "title", "threshold", "coin_reward", "sort_order") VALUES
    ('streak-7',  'STREAK', 'Khởi động bền bỉ', 7, 25, 1),
    ('streak-14', 'STREAK', 'Hai tuần giữ nhịp', 14, 50, 2),
    ('streak-30', 'STREAK', 'Đội trưởng kỷ luật', 30, 100, 3),
    ('level-3',   'LEVEL',  'Gương mặt triển vọng', 3, 25, 4),
    ('level-5',   'LEVEL',  'Cầu thủ chủ lực', 5, 50, 5),
    ('level-10',  'LEVEL',  'Ngôi sao học viện', 10, 100, 6);

-- Consecutive covered dates share an island. Only actual activity adds a streak day.
WITH covered AS (
    SELECT "user_id", "date", ("attempts" > 0 OR "checked_in") AS active,
           "date" - (ROW_NUMBER() OVER (PARTITION BY "user_id" ORDER BY "date"))::integer AS island
    FROM "daily_activities"
    WHERE "attempts" > 0 OR "checked_in" OR "freeze_used"
), streaks AS (
    SELECT "user_id", MAX("date") FILTER (WHERE active) AS last_active_date,
           COUNT(*) FILTER (WHERE active)::integer AS days
    FROM covered
    GROUP BY "user_id", island
    HAVING BOOL_OR(active)
), latest AS (
    SELECT DISTINCT ON ("user_id") "user_id", last_active_date, days,
           MAX(days) OVER (PARTITION BY "user_id") AS longest
    FROM streaks
    ORDER BY "user_id", last_active_date DESC
), xp AS (
    SELECT "user_id", SUM("xp")::integer AS total
    FROM "daily_activities"
    GROUP BY "user_id"
)
INSERT INTO "streak_states" (
    "user_id", "last_active_date", "current_count", "longest_count", "freeze_balance", "total_xp", "updated_at"
)
SELECT u."id", s.last_active_date, COALESCE(s.days, 0), COALESCE(s.longest, 0),
       u."streak_freeze_count", COALESCE(xp.total, 0), CURRENT_TIMESTAMP
FROM "users" u
LEFT JOIN latest s ON s."user_id" = u."id"
LEFT JOIN xp ON xp."user_id" = u."id";

INSERT INTO "user_milestones" ("user_id", "milestone_id", "claimed_at", "reward_key")
SELECT c."user_id", m."id", c."created_at", c."reward_key"
FROM "coin_transactions" c
JOIN "milestones" m ON m."id" = c."reference_id"
WHERE c."source" = 'MILESTONE'
  AND c."reward_key" = 'MILESTONE:' || c."user_id" || ':' || m."id";

COMMIT;
