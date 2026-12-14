CREATE TABLE IF NOT EXISTS "wali" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL UNIQUE,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "wali_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "wali_murid" (
  "id" TEXT PRIMARY KEY,
  "waliId" TEXT NOT NULL,
  "muridId" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'PENDING',
  "approvedBy" TEXT,
  "approvedAt" TIMESTAMP(3),
  "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "endedAt" TIMESTAMP(3),
  CONSTRAINT "wali_murid_waliId_fkey" FOREIGN KEY ("waliId") REFERENCES "wali"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "wali_murid_muridId_fkey" FOREIGN KEY ("muridId") REFERENCES "murid"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "wali_murid_waliId_muridId_key" UNIQUE ("waliId", "muridId")
);

CREATE INDEX IF NOT EXISTS "wali_murid_muridId_status_idx"
  ON "wali_murid"("muridId", "status");
