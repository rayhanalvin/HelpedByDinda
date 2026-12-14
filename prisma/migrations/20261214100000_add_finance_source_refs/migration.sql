ALTER TABLE "finance_transactions"
  ADD COLUMN IF NOT EXISTS "sourceType" TEXT,
  ADD COLUMN IF NOT EXISTS "sourceId" TEXT,
  ADD COLUMN IF NOT EXISTS "sourceRef" TEXT,
  ADD COLUMN IF NOT EXISTS "reversalOf" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "finance_transactions_sourceRef_key"
  ON "finance_transactions"("sourceRef")
  WHERE "sourceRef" IS NOT NULL;

CREATE INDEX IF NOT EXISTS "finance_transactions_sourceType_sourceId_idx"
  ON "finance_transactions"("sourceType", "sourceId");
