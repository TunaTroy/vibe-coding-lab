BEGIN;

-- CreateEnum
CREATE TYPE "ShopTier" AS ENUM ('WEEK', 'MONTH', 'QUARTER', 'YEAR');

-- CreateEnum
CREATE TYPE "ShopRedemptionStatus" AS ENUM ('REQUESTED', 'APPROVED', 'FULFILLED', 'REJECTED', 'CANCELLED');

-- CreateTable
CREATE TABLE "shop_settings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "coins_per_1000_vnd" INTEGER NOT NULL,

    CONSTRAINT "shop_settings_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "shop_settings_singleton_check" CHECK ("id" = 1 AND "coins_per_1000_vnd" > 0)
);

-- CreateTable
CREATE TABLE "shop_tier_policies" (
    "tier" "ShopTier" NOT NULL,
    "min_vnd" INTEGER NOT NULL,
    "max_vnd" INTEGER NOT NULL,
    "max_per_period" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "shop_tier_policies_pkey" PRIMARY KEY ("tier"),
    CONSTRAINT "shop_tier_policies_limits_check" CHECK ("min_vnd" > 0 AND "max_vnd" >= "min_vnd" AND "max_per_period" > 0)
);

-- CreateTable
CREATE TABLE "shop_items" (
    "id" TEXT NOT NULL,
    "tier" "ShopTier" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "emoji" TEXT,
    "icon_key" TEXT,
    "price_vnd" INTEGER NOT NULL,
    "price_coins" INTEGER NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "version" INTEGER NOT NULL DEFAULT 0,
    "sample_key" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "shop_items_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "shop_items_offer_check" CHECK ("price_vnd" > 0 AND "price_coins" > 0 AND "version" >= 0 AND "sort_order" >= 0),
    CONSTRAINT "shop_items_icon_check" CHECK (("emoji" IS NULL) <> ("icon_key" IS NULL))
);

-- CreateTable
CREATE TABLE "shop_redemptions" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "item_id" TEXT NOT NULL,
    "status" "ShopRedemptionStatus" NOT NULL DEFAULT 'REQUESTED',
    "tier" "ShopTier" NOT NULL,
    "period_key" TEXT NOT NULL,
    "coins_spent" INTEGER NOT NULL,
    "price_vnd_at_request" INTEGER NOT NULL,
    "item_snapshot" JSONB NOT NULL,
    "request_id" UUID NOT NULL,
    "item_version_at_request" INTEGER NOT NULL,
    "requested_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approved_at" TIMESTAMPTZ(3),
    "rejected_at" TIMESTAMPTZ(3),
    "cancelled_at" TIMESTAMPTZ(3),
    "fulfilled_at" TIMESTAMPTZ(3),
    "decided_at" TIMESTAMPTZ(3),
    "decided_by_id" TEXT,
    "rejection_reason" TEXT,
    "spend_reward_key" TEXT NOT NULL,
    "refund_reward_key" TEXT,

    CONSTRAINT "shop_redemptions_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "shop_redemptions_amount_check" CHECK ("coins_spent" > 0 AND "price_vnd_at_request" > 0 AND "item_version_at_request" >= 0),
    CONSTRAINT "shop_redemptions_snapshot_check" CHECK (COALESCE(
        jsonb_typeof("item_snapshot" -> 'title') = 'string'
        AND "item_snapshot" ->> 'tier' = "tier"::text
        AND "item_snapshot" -> 'priceCoins' = to_jsonb("coins_spent")
        AND "item_snapshot" -> 'priceVnd' = to_jsonb("price_vnd_at_request"), false)),
    CONSTRAINT "shop_redemptions_reward_keys_check" CHECK (
        "spend_reward_key" = ('SHOP:' || "id")
        AND ("refund_reward_key" IS NOT NULL) = ("status" IN ('REJECTED', 'CANCELLED'))
        AND ("refund_reward_key" IS NULL OR "refund_reward_key" = ('SHOP_REFUND:' || "id"))
    )
);

-- CreateIndex
CREATE UNIQUE INDEX "shop_items_sample_key_key" ON "shop_items"("sample_key");

-- CreateIndex
CREATE INDEX "shop_items_tier_active_sort_order_id_idx" ON "shop_items"("tier", "active", "sort_order", "id");

-- CreateIndex
CREATE UNIQUE INDEX "shop_redemptions_spend_reward_key_key" ON "shop_redemptions"("spend_reward_key");

-- CreateIndex
CREATE UNIQUE INDEX "shop_redemptions_refund_reward_key_key" ON "shop_redemptions"("refund_reward_key");

-- CreateIndex
CREATE INDEX "shop_redemptions_user_id_tier_period_key_status_idx" ON "shop_redemptions"("user_id", "tier", "period_key", "status");

-- CreateIndex
CREATE INDEX "shop_redemptions_tier_period_key_status_idx" ON "shop_redemptions"("tier", "period_key", "status");

-- CreateIndex
CREATE INDEX "shop_redemptions_status_requested_at_id_idx" ON "shop_redemptions"("status", "requested_at", "id");

-- CreateIndex
CREATE INDEX "shop_redemptions_user_id_requested_at_id_idx" ON "shop_redemptions"("user_id", "requested_at", "id");

-- CreateIndex
CREATE INDEX "shop_redemptions_requested_at_id_idx" ON "shop_redemptions"("requested_at", "id");

-- CreateIndex
CREATE UNIQUE INDEX "shop_redemptions_user_id_request_id_key" ON "shop_redemptions"("user_id", "request_id");

-- AddForeignKey
ALTER TABLE "shop_redemptions" ADD CONSTRAINT "shop_redemptions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shop_redemptions" ADD CONSTRAINT "shop_redemptions_decided_by_id_fkey" FOREIGN KEY ("decided_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shop_redemptions" ADD CONSTRAINT "shop_redemptions_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "shop_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

COMMIT;
