DROP INDEX IF EXISTS "finance_transactions_sourceType_sourceId_idx";
DROP INDEX IF EXISTS "finance_transactions_sourceRef_key";

ALTER TABLE "finance_transactions"
  DROP COLUMN IF EXISTS "reversalOf",
  DROP COLUMN IF EXISTS "sourceRef",
  DROP COLUMN IF EXISTS "sourceId",
  DROP COLUMN IF EXISTS "sourceType";
